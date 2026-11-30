import { bookingButton } from "@/lib/audit/checks/booking/booking-button";
import { tapToCall } from "@/lib/audit/checks/booking/tap-to-call";
import { worksOnPhones } from "@/lib/audit/checks/booking/works-on-phones";
import type { Check } from "@/lib/audit/checks/check";

/** The "Easy to book" checks, in report order. */
export const bookingChecks: Check[] = [bookingButton, tapToCall, worksOnPhones];
