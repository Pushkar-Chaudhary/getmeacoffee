import { NextResponse } from "next/server";
import { getAuthenticatedUserOrNull } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { deleteStoredUpload, saveValidatedUpload } from "@/lib/storage";
import { esewaQrConfigSchema } from "@/lib/validation";
import { CreatorProfile, isCreatorEsewaReady } from "@/models/CreatorProfile";

export async function GET() {
  try {
    const user = await getAuthenticatedUserOrNull();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const profile = await CreatorProfile.findOne({ userId: user._id })
      .select("esewaConfig")
      .lean();

    const cfg = profile?.esewaConfig ?? {
      qrImageKey: null,
      esewaPhone: "",
      accountHolderName: "",
      isEnabled: false,
    };

    return NextResponse.json({
      esewaConfig: {
        qrImageKey: cfg.qrImageKey ?? null,
        qrImageUrl: cfg.qrImageKey ? `/api/files/qr/${cfg.qrImageKey}` : null,
        esewaPhone: cfg.esewaPhone ?? "",
        accountHolderName: cfg.accountHolderName ?? "",
        isEnabled: Boolean(cfg.isEnabled),
        isReady: isCreatorEsewaReady({ esewaConfig: cfg }),
      },
    });
  } catch (error) {
    console.error("[dashboard/esewa GET] Error:", error);
    return NextResponse.json(
      { error: "Failed to load eSewa configuration." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  let savedQrKey: string | null = null;
  try {
    const user = await getAuthenticatedUserOrNull();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!user.emailVerifiedAt) {
      return NextResponse.json(
        { error: "Verify your email address before configuring eSewa donations." },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const esewaPhone = String(formData.get("esewaPhone") ?? "");
    const accountHolderName = String(formData.get("accountHolderName") ?? "");
    const isEnabled = String(formData.get("isEnabled") ?? "false") === "true";
    const removeQr = String(formData.get("removeQr") ?? "false") === "true";
    const qrFile = formData.get("qrFile");

    const parsed = esewaQrConfigSchema.safeParse({
      esewaPhone,
      accountHolderName,
      isEnabled,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid eSewa settings." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const profile = await CreatorProfile.findOne({ userId: user._id });
    if (!profile) {
      return NextResponse.json({ error: "Creator profile not found." }, { status: 404 });
    }

    let nextQrKey = profile.esewaConfig?.qrImageKey ?? null;
    const oldQrKey = profile.esewaConfig?.qrImageKey ?? null;

    if (removeQr) {
      nextQrKey = null;
    }

    if (qrFile instanceof File && qrFile.size > 0) {
      const saved = await saveValidatedUpload(qrFile, "qr");
      savedQrKey = saved.key;
      nextQrKey = saved.key;
    }

    if (parsed.data.isEnabled && !nextQrKey) {
      return NextResponse.json(
        { error: "Upload your personal eSewa QR code before enabling donations." },
        { status: 400 }
      );
    }

    profile.esewaConfig = {
      qrImageKey: nextQrKey,
      esewaPhone: parsed.data.esewaPhone,
      accountHolderName: parsed.data.accountHolderName,
      isEnabled: parsed.data.isEnabled,
      updatedAt: new Date(),
    };
    await profile.save();

    if (oldQrKey && oldQrKey !== nextQrKey) {
      await deleteStoredUpload("qr", oldQrKey);
    }

    return NextResponse.json({
      ok: true,
      esewaConfig: {
        qrImageKey: nextQrKey,
        qrImageUrl: nextQrKey ? `/api/files/qr/${nextQrKey}` : null,
        esewaPhone: profile.esewaConfig.esewaPhone,
        accountHolderName: profile.esewaConfig.accountHolderName,
        isEnabled: profile.esewaConfig.isEnabled,
        isReady: isCreatorEsewaReady(profile),
      },
    });
  } catch (error) {
    if (savedQrKey) {
      await deleteStoredUpload("qr", savedQrKey);
    }
    console.error("[dashboard/esewa PUT] Error:", error);
    return NextResponse.json(
      { error: "Failed to save eSewa settings. Please try again." },
      { status: 500 }
    );
  }
}
