import { NextResponse } from "next/server";
import { getAuthenticatedUserOrNull } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { sendDonationVerifiedEmails } from "@/lib/email";
import { donationVerificationDecisionSchema } from "@/lib/validation";
import { Contribution } from "@/models/Contribution";
import { CreatorProfile } from "@/models/CreatorProfile";
import { Project } from "@/models/Project";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUserOrNull();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = donationVerificationDecisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid decision." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const now = new Date();
    const nextStatus = parsed.data.decision === "VERIFY" ? "VERIFIED" : "REJECTED";

    // Atomic conditional update: only the owning creator can transition PENDING -> VERIFIED/REJECTED
    const updated = await Contribution.findOneAndUpdate(
      {
        _id: id,
        creatorUserId: user._id,
        status: "PENDING",
      },
      {
        $set:
          nextStatus === "VERIFIED"
            ? {
                status: "VERIFIED",
                verifiedAt: now,
                rejectedAt: null,
                rejectionReason: null,
              }
            : {
                status: "REJECTED",
                rejectedAt: now,
                verifiedAt: null,
                rejectionReason:
                  parsed.data.rejectionReason || "Not confirmed by creator.",
              },
      },
      { new: true }
    );

    if (!updated) {
      const existing = await Contribution.findOne({
        _id: id,
        creatorUserId: user._id,
      })
        .select("status")
        .lean();

      if (!existing) {
        return NextResponse.json({ error: "Donation not found." }, { status: 404 });
      }
      return NextResponse.json(
        { error: `Donation has already been marked ${existing.status}.` },
        { status: 409 }
      );
    }

    if (nextStatus === "VERIFIED") {
      if (updated.projectId) {
        await Project.findByIdAndUpdate(updated.projectId, {
          $inc: { raisedAmountNpr: updated.amount },
        });
      }

      const profile = await CreatorProfile.findById(updated.creatorId)
        .select("username displayName")
        .lean();

      if (user.preferences?.emailOnContribution) {
        await sendDonationVerifiedEmails({
          creatorEmail: user.email,
          creatorName: profile?.displayName ?? user.name,
          creatorUsername: profile?.username ?? "",
          supporterName: updated.supporterName,
          amountNpr: updated.amount,
          transactionRef: updated.transactionRef,
          message: updated.message,
        });
      }
    }

    return NextResponse.json({
      ok: true,
      donation: {
        _id: updated._id.toString(),
        status: updated.status,
        verifiedAt: updated.verifiedAt ? updated.verifiedAt.toISOString() : null,
        rejectedAt: updated.rejectedAt ? updated.rejectedAt.toISOString() : null,
        rejectionReason: updated.rejectionReason ?? null,
      },
    });
  } catch (error) {
    console.error("[dashboard/contributions/[id] PATCH] Error:", error);
    return NextResponse.json(
      { error: "Failed to update donation status." },
      { status: 500 }
    );
  }
}
