/* eslint-disable indent */
/* eslint-disable curly */
import { BookingStatus } from "@/constants/constants";
import { useTranslation } from "react-i18next";
import React, { useState, useRef } from "react";
import LoadingElement from "../shared/loading";

const statusColors = {
  done: "#29b4c3 ",
  cancel: "#c3292c",
  wait: "#F49A13",
  approve: "#3b5a92",
  delayed: "#C1C1C1",
};

// eslint-disable-next-line complexity
const StatusButtonWithMenu = ({ status, items = [], isSending, disabled = false }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const btnRef = useRef(null);
  const statusObj = BookingStatus[status] || {};
  const bg = statusColors[status] || "#29b4c3";
  const text = statusObj.label ? t(statusObj.label) : status;

  // إغلاق القائمة عند الضغط خارجها
  React.useEffect(() => {
    function handleClickOutside(event) {
      if (btnRef.current && !btnRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  // eslint-disable-next-line no-unused-vars
  const filteredItems = React.useMemo(() => {
    if (!items) return [];

    switch (status) {
      case "approve": // تم تأكيد
        return items.filter(item => item.value !== "wait" && item.value !== status);

      case "cancel": // ملغى
      case "done": // منتهي
        return []; // ما في خيارات

      case "delayed": // متلكئ
        return items.filter(item => ["cancel", "done"].includes(item.value));

      default:
        // eslint-disable-next-line indent
        return items.filter(item => item.value !== status);
    }
  }, [items, status]);

  return (
    <div style={{ display: "inline-block", position: "relative" }} ref={btnRef}>
      <div
        style={{
          background: bg,
          borderRadius: 4,
          color: "#fff",
          fontSize: "0.75rem",
          display: "flex",
          alignItems: "center",
          minWidth: 100,
          textAlign: "center",
          padding: 6,
          cursor: "pointer",
          gap: 8,
          justifyContent: "center",
        }}
        onClick={() => !disabled && setOpen(v => !v)}
      >
        <span style={{}}>{text}</span>
        {isSending ? (
          <LoadingElement size={10} color="#fff" />
        ) : (
          status !== "done" &&
          status !== "cancel" &&
          !disabled && (
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{
                transition: "transform 0.2s",
                transform: open ? "rotate(180deg)" : "rotate(0deg)",
              }}
            >
              <path
                d="M4 6l4 4 4-4"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )
        )}
      </div>
      {open && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            background: "#fff",
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            borderRadius: 4,
            minWidth: 100,
            zIndex: 100,
            width: "100%",
          }}
        >
          {filteredItems
            .filter(item => item?.value !== "cancel")
            .map((item, idx) => (
              <div
                key={idx}
                style={{
                  padding: "8px 12px",
                  fontSize: "0.75rem",
                  cursor: "pointer",
                  color: "#333",
                }}
                onClick={() => {
                  setOpen(false);
                  if (typeof item === "object" && typeof item.onClick === "function") {
                    item.onClick(item);
                  }
                }}
              >
                {typeof item === "string" ? item : t(item.label)}
              </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default StatusButtonWithMenu;
