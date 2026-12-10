import { Suspense } from "react";
import { requireAuthenticatedUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { CreatorProfile, isCreatorEsewaReady } from "@/models/CreatorProfile";
import PaymentsSettingsClient, {
  type EsewaConfigState,
} from "./PaymentsSettingsClient";

async function PaymentsLoader() {
  const user = await requireAuthenticatedUser();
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

  const initialConfig: EsewaConfigState = {
    qrImageKey: cfg.qrImageKey ?? null,
    qrImageUrl: cfg.qrImageKey ? `/api/files/qr/${cfg.qrImageKey}` : null,
    esewaPhone: cfg.esewaPhone ?? "",
    accountHolderName: cfg.accountHolderName ?? "",
    isEnabled: Boolean(cfg.isEnabled),
    isReady: isCreatorEsewaReady({ esewaConfig: cfg }),
  };

  return (
    <PaymentsSettingsClient
      initialConfig={initialConfig}
      emailVerified={Boolean(user.emailVerifiedAt)}
    />
  );
}

export default function DashboardPaymentsPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-2xl font-semibold text-[#29231F] sm:text-3xl">
        eSewa donation setup
      </h1>
      <p className="mt-1.5 text-sm text-[#81766E]">
        Upload your personal eSewa QR code so supporters can send NPR directly
        to your account.
      </p>

      <Suspense
        fallback={
          <div className="mt-6 h-80 animate-pulse rounded-xl border border-[#E9E3DC] bg-white" />
        }
      >
        <PaymentsLoader />
      </Suspense>
    </div>
  );
}
