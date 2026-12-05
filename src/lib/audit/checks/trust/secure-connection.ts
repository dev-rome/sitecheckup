import type { Check } from "@/lib/audit/checks/check";

/**
 * Was the page served over https? Certificates are always verified when we
 * fetch, so reaching an https page means its certificate is valid.
 */
export const secureConnection: Check = {
  id: "secure-connection",
  name: "Secure connection",
  category: "trust",
  source: "our-check",
  run(page) {
    if (page.secure) {
      return {
        status: "passed",
        title: "Loads over a secure connection",
        details: `Served over https with a valid certificate: ${page.url.origin}.`,
      };
    }
    return {
      status: "serious",
      title: "Not a secure connection",
      meaning:
        "Browsers label your site “Not secure”, and anything typed into it can be read by others.",
      fix: "Turn on HTTPS (most hosts include a free certificate) and send http visitors to https.",
      details: `The page was served over plain http: ${page.url.href}.`,
    };
  },
};
