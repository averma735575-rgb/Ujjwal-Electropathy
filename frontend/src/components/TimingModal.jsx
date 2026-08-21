import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PhoneCall, X } from "lucide-react";
import { siteConfig } from "../siteConfig";

const emergency = import.meta.env.VITE_EMERGENCY_PHONE || siteConfig.contact.emergency;
const formatTel = (value) => value?.replace(/\s+/g, "").replace(/[^+\d]/g, "") || "";

export default function TimingModal({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div className="modal-content" initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }}>
            <div className="modal-header">
              <div>
                <span className="eyebrow">CLINIC TIMINGS</span>
                <h2>Ujjwal Electropathy Timings</h2>
              </div>
              <button className="close-btn" onClick={onClose} aria-label="Close modal">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="timing-block">
                <h3>OPD Timings</h3>
                <p>{siteConfig.timings.opdMorning}</p>
                <p>{siteConfig.timings.opdEvening}</p>
              </div>
              <div className="timing-block">
                <h3>Working Days</h3>
                <p>{siteConfig.timings.days}</p>
              </div>
              <div className="timing-block">
                <h3>Emergency</h3>
                <p>{siteConfig.timings.emergency}</p>
                <a className="btn emergency" href={`tel:${formatTel(emergency)}`}>
                  <PhoneCall size={18} /> Call Now
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
