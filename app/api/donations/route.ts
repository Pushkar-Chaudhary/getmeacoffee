import { NextResponse } from "next/server";
import { generateRandomToken, hashToken } from "@/lib/security";
import { connectToDatabase } from "@/lib/db";
import { checkRateLimit, getIpFromRequest } from "@/lib/rate-limit";
import { deleteStoredUpload, saveValidatedUpload } from "@/lib/storage";
import { directDonationSubmissionSchema } from "@/lib/validation";
import { Contribution } from "@/models/Contribution";
import { CreatorProfile, isCreatorEsewaReady } from "@/models/CreatorProfile";
import { getPlatformSettings } from "@/models/PlatformSettings";
import { Project } from "@/models/Project";
import { User } from "@/models/User";

export async function POST(request: Request) {
  let savedScreenshotKey: string | null = null;

  try {
    const ip = getIpFromRequest(request);
    const rate = await checkRateLimit(`submit-donation:${ip}`, 15, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many donation submissions. Please wait a few minutes." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const formData = await request.formData();
    const rawPayload = {
      creatorUsername: String(formData.get("creatorUsername") ?? ""),
      projectSlug: formData.get("projectSlug")
        ? String(formData.get("projectSlug"))
        : undefined,
      supporterName: String(formData.get("supporterName") ?? ""),
      isAnonymous: String(formData.get("isAnonymous") ?? "false") === "true",
      amount: formData.get("amount"),
      transactionRef: String(formData.get("transactionRef") ?? ""),
      message: String(formData.get("message") ?? ""),
    };

    const parsed = directDonationSubmissionSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid donation confirmation." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const settings = await getPlatformSettings();

    if (settings.maintenanceMode) {
      return NextResponse.json(
        { error: "Donations are temporarily paused for maintenance." },
        { status: 503 }
      );
    }

    const {
      creatorUsername,
      projectSlug,
      supporterName,
      isAnonymous,
      amount,
      transactionRef,
      message,
    } = parsed.data;

    if (amount < settings.minContributionNpr || amount > settings.maxContributionNpr) {
      return NextResponse.json(
        {
          error: `Donation amount must be between NPR ${settings.minContributionNpr} and NPR ${settings.maxContributionNpr}.`,
        },
        { status: 400 }
      );
    }

    const creator = await CreatorProfile.findOne({
      username: creatorUsername,
      isPublic: true,
    });

    if (!creator) {
      return NextResponse.json({ error: "Creator not found." }, { status: 404 });
    }

    const creatorUser = await User.findById(creator.userId)
      .select("accountStatus")
      .lean();
    if (!creatorUser || creatorUser.accountStatus === "disabled") {
      return NextResponse.json({ error: "Creator account unavailable." }, { status: 403 });
    }

    if (creator.availabilityStatus === "paused" || !isCreatorEsewaReady(creator)) {
      return NextResponse.json(
        { error: "This creator is not currently accepting eSewa donations." },
        { status: 400 }
      );
    }

    const duplicate = await Contribution.exists({ transactionRef });
    if (duplicate) {
      return NextResponse.json(
        {
          error:
            "This eSewa transaction reference has already been submitted. Duplicate references are not allowed.",
        },
        { status: 409 }
      );
    }

    let projectId = null;
    let contributionType: "tip" | "project" = "tip";

    if (projectSlug) {
      const project = await Project.findOne({
        slug: projectSlug,
        creatorId: creator._id,
        status: "published",
      })
        .select("_id deadline")
        .lean();

      if (!project) {
        return NextResponse.json({ error: "Project not found." }, { status: 404 });
      }
      if (project.deadline && new Date(project.deadline).getTime() < Date.now()) {
        return NextResponse.json(
          { error: "This project's deadline has passed." },
          { status: 400 }
        );
      }
      projectId = project._id;
      contributionType = "project";
    }

    const screenshotFile = formData.get("screenshot");
    if (screenshotFile instanceof File && screenshotFile.size > 0) {
      const saved = await saveValidatedUpload(screenshotFile, "screenshots");
      savedScreenshotKey = saved.key;
    }

    const displaySupporter =
      isAnonymous || !supporterName.trim()
        ? "Anonymous Supporter"
        : supporterName.trim();

    const statusToken = generateRandomToken();
    const created = await Contribution.create({
      creatorId: creator._id,
      creatorUserId: creator.userId,
      projectId,
      contributionType,
      supporterName: displaySupporter,
      amount,
      currency: "NPR",
      transactionRef,
      statusTokenHash: hashToken(statusToken),
      message,
      isAnonymous: isAnonymous || !supporterName.trim(),
      screenshotKey: savedScreenshotKey,
      status: "PENDING",
    });

    return NextResponse.json(
      {
        ok: true,
        donation: {
          id: created._id.toString(),
          status: created.status,
          amount: created.amount,
          transactionRef: created.transactionRef,
          statusToken,
        },
        message:
          "Donation confirmation submitted as PENDING. The creator will verify receipt in their eSewa account.",
      },
      { status: 201 }
    );
  } catch (error) {
    if (savedScreenshotKey) {
      await deleteStoredUpload("screenshots", savedScreenshotKey);
    }
    const mongoErr = error as { code?: number };
    if (mongoErr?.code === 11000) {
      return NextResponse.json(
        { error: "This eSewa transaction reference has already been submitted." },
        { status: 409 }
      );
    }
    console.error("[api/donations POST] Error:", error);
    return NextResponse.json(
      {
        error: "Unable to record donation confirmation. Please try again.",
      },
      { status: 500 }
    );
  }
}
