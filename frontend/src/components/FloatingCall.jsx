import React from "react";
import { PhoneCall } from "lucide-react";
import { siteConfig } from "../siteConfig";

const emergency = import.meta.env.VITE_EMERGENCY_PHONE || siteConfig.contact.emergency;
const formatTel = (value) => value?.replace(/\s+/g, "").replace(/[^+\d]/g, "") || "";

export default function FloatingCall() {
  return (
    <a className="floating-call" href={`tel:${formatTel(emergency)}`} aria-label="Emergency call">
      <PhoneCall size={24} />
    </a>
  );
}
