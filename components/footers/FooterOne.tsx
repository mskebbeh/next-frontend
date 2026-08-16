// components/footers/FooterOne.tsx
'use client';

import Link from "next/link";
import Logo from "@/components/headers/Logo";
import { useFooterData } from "./shared/useFooterData";
import { FooterSkeleton } from "./shared/FooterSkeleton";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "./shared/FooterIcons";

export default function FooterOne() {
  const {
    aboutData,
    loading,
    hasLoadedData,
    isDarkMode,
    siteColor,
    brandColor,
    backgroundColor,
    textColor,
    subTextColor,
    borderColor,
    shouldUseCategoryStyling,
    isMobile,
    isSmallMobile,
    t,
    getLocalizedHref,
    getDescription,
    themeForLogo,
    footerKey,
    handleBrandClick,
  } = useFooterData();

  if (loading && !hasLoadedData) {
    return (
      <FooterSkeleton
        isDarkMode={isDarkMode}
        siteColor={siteColor}
        borderColor={borderColor}
        isSmallMobile={isSmallMobile}
      />
    );
  }

  return (
    <footer
      key={footerKey}
      suppressHydrationWarning
      style={{
        backgroundColor,
        color: textColor,
        padding: 0,
        transition: "background-color 0.4s ease, color 0.4s ease",
        borderTop: `1px solid ${borderColor}`,
        fontFamily: "system-ui, -apple-system, sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Decorative orbs */}
      <div
        suppressHydrationWarning
        style={{
          position: "absolute",
          top: "-40%",
          right: "-10%",
          width: isSmallMobile ? "200px" : "500px",
          height: isSmallMobile ? "200px" : "500px",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${shouldUseCategoryStyling ? brandColor : siteColor}12 0%, transparent 70%)`,
          pointerEvents: "none",
        }}
      />
      <div
        suppressHydrationWarning
        style={{
          position: "absolute",
          bottom: "-30%",
          left: "-5%",
          width: isSmallMobile ? "150px" : "400px",
          height: isSmallMobile ? "150px" : "400px",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${shouldUseCategoryStyling ? brandColor : siteColor}08 0%, transparent 70%)`,
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          padding: isSmallMobile
            ? "32px 16px 16px"
            : isMobile
            ? "40px 20px 20px"
            : "56px 32px 24px",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Brand Bar */}
        <div
          suppressHydrationWarning
          style={{
            display: "flex",
            flexDirection: isSmallMobile ? "column" : "row",
            justifyContent: "space-between",
            alignItems: "center",
            padding: isSmallMobile
              ? "20px 16px"
              : isMobile
              ? "24px 20px"
              : "32px 28px",
            background:
              shouldUseCategoryStyling || !isDarkMode
                ? "rgba(255,255,255,0.06)"
                : isDarkMode
                ? "rgba(255,255,255,0.03)"
                : "rgba(0,0,0,0.04)",
            borderRadius: isSmallMobile ? "14px" : "18px",
            border: `1px solid ${borderColor}`,
            backdropFilter: "blur(16px)",
            gap: isSmallMobile ? "16px" : "20px",
          }}
        >
          {/* Logo & Brand */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: isSmallMobile ? "12px" : "16px",
              cursor: "pointer",
              flex: 1,
            }}
            onClick={handleBrandClick}
          >
            <Logo
              theme={themeForLogo}
              brandColor={shouldUseCategoryStyling ? brandColor : siteColor}
            />
            <div>
              <span
                style={{
                  fontSize: isSmallMobile
                    ? "18px"
                    : isMobile
                    ? "20px"
                    : "24px",
                  fontWeight: "700",
                  color: textColor,
                  lineHeight: 1.2,
                  display: "block",
                }}
              >
                {aboutData?.name || t("footer.brand_name")}
              </span>
              {aboutData?.subtitle && (
                <span
                  style={{
                    fontSize: isSmallMobile ? "10px" : "12px",
                    color: subTextColor,
                    opacity: 0.6,
                    letterSpacing: "0.3px",
                  }}
                >
                  {aboutData.subtitle}
                </span>
              )}
            </div>
          </div>

          {/* Social & Contact */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: isSmallMobile ? "12px" : isMobile ? "16px" : "24px",
              flexWrap: "wrap",
              justifyContent: isSmallMobile ? "center" : "flex-end",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: isSmallMobile ? "6px" : "8px",
              }}
            >
              {aboutData?.facebook && (
                <a
                  href={`https://www.facebook.com/${aboutData.facebook}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: isSmallMobile ? "34px" : "38px",
                    height: isSmallMobile ? "34px" : "38px",
                    borderRadius: "50%",
                    backgroundColor: `${textColor}08`,
                    color: textColor,
                    transition: "all 0.3s ease",
                    border: `1px solid ${borderColor}`,
                    textDecoration: "none",
                    opacity: 0.6,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#1877F2";
                    e.currentTarget.style.color = "#ffffff";
                    e.currentTarget.style.transform = "scale(1.1)";
                    e.currentTarget.style.opacity = "1";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = `${textColor}08`;
                    e.currentTarget.style.color = textColor;
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.opacity = "0.6";
                  }}
                >
                  <FacebookIcon size={isSmallMobile ? 14 : 18} />
                </a>
              )}
              {aboutData?.instagram && (
                <a
                  href={`https://www.instagram.com/${aboutData.instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: isSmallMobile ? "34px" : "38px",
                    height: isSmallMobile ? "34px" : "38px",
                    borderRadius: "50%",
                    backgroundColor: `${textColor}08`,
                    color: textColor,
                    transition: "all 0.3s ease",
                    border: `1px solid ${borderColor}`,
                    textDecoration: "none",
                    opacity: 0.6,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background =
                      "radial-gradient(circle at 30% 110%, #fdf497 0%, #fd5949 45%, #d6249f 60%, #285AEB 90%)";
                    e.currentTarget.style.color = "#ffffff";
                    e.currentTarget.style.transform = "scale(1.1)";
                    e.currentTarget.style.opacity = "1";
                    e.currentTarget.style.borderColor = "transparent";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = `${textColor}08`;
                    e.currentTarget.style.color = textColor;
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.opacity = "0.6";
                    e.currentTarget.style.borderColor = borderColor;
                  }}
                >
                  <InstagramIcon size={isSmallMobile ? 14 : 18} />
                </a>
              )}
              {aboutData?.tiktok && (
                <a
                  href={`https://www.tiktok.com/@${aboutData.tiktok}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: isSmallMobile ? "34px" : "38px",
                    height: isSmallMobile ? "34px" : "38px",
                    borderRadius: "50%",
                    backgroundColor: `${textColor}08`,
                    color: textColor,
                    transition: "all 0.3s ease",
                    border: `1px solid ${borderColor}`,
                    textDecoration: "none",
                    opacity: 0.6,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#000000";
                    e.currentTarget.style.color = "#ffffff";
                    e.currentTarget.style.transform = "scale(1.1)";
                    e.currentTarget.style.opacity = "1";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = `${textColor}08`;
                    e.currentTarget.style.color = textColor;
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.opacity = "0.6";
                  }}
                >
                  <TikTokIcon size={isSmallMobile ? 14 : 18} />
                </a>
              )}
            </div>

            {(aboutData?.facebook || aboutData?.instagram || aboutData?.tiktok) && (
              <div
                style={{
                  width: "1px",
                  height: isSmallMobile ? "24px" : "32px",
                  backgroundColor: borderColor,
                  display: isSmallMobile ? "none" : "block",
                }}
              />
            )}

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: isSmallMobile ? "8px" : "12px",
                flexWrap: "wrap",
                justifyContent: "center",
              }}
            >
              {aboutData?.phone && (
                <a
                  href={`tel:${aboutData.phone}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: isSmallMobile ? "12px" : "14px",
                    color: subTextColor,
                    textDecoration: "none",
                    opacity: 0.7,
                    transition: "opacity 0.3s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.7")}
                >
                  <span>📞</span>
                  {aboutData.phone}
                </a>
              )}
              {aboutData?.email && (
                <a
                  href={`mailto:${aboutData.email}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: isSmallMobile ? "12px" : "14px",
                    color: subTextColor,
                    textDecoration: "none",
                    opacity: 0.7,
                    transition: "opacity 0.3s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.7")}
                >
                  <span>✉️</span>
                  {aboutData.email}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div
          suppressHydrationWarning
          style={{
            marginTop: isSmallMobile ? "16px" : "24px",
            padding: isSmallMobile
              ? "12px 16px"
              : isMobile
              ? "14px 20px"
              : "16px 24px",
            backgroundColor:
              shouldUseCategoryStyling || !isDarkMode
                ? "rgba(0,0,0,0.08)"
                : isDarkMode
                ? "rgba(255,255,255,0.02)"
                : "rgba(0,0,0,0.03)",
            borderRadius: isSmallMobile ? "10px" : "12px",
            borderTop: `1px solid ${borderColor}`,
            display: "flex",
            flexDirection: isSmallMobile ? "column" : "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: isSmallMobile ? "6px" : "0",
          }}
        >
          <span
            style={{
              color: subTextColor,
              fontSize: isSmallMobile ? "10px" : "13px",
              opacity: 0.5,
            }}
          >
            {t("footer.copyright", { year: new Date().getFullYear() })}
          </span>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: isSmallMobile ? "8px" : "12px",
            }}
          >
            <span
              style={{
                color: subTextColor,
                fontSize: isSmallMobile ? "9px" : "12px",
                opacity: 0.3,
              }}
            >
              {t("footer.powered_by")}
            </span>
            <a
              href={getLocalizedHref("/")}
              style={{
                color: textColor,
                fontWeight: "600",
                fontSize: isSmallMobile ? "10px" : "13px",
                textDecoration: "none",
                opacity: 0.6,
                transition: "opacity 0.3s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.6")}
            >
              {aboutData?.name || t("footer.brand_name")}
            </a>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          footer > div > div:first-child {
            flex-direction: column !important;
            text-align: center !important;
          }
          footer > div > div:first-child > div:first-child {
            justify-content: center !important;
          }
          footer > div > div:first-child > div:last-child {
            justify-content: center !important;
            width: 100% !important;
          }
          footer > div > div:last-child {
            flex-direction: column !important;
            text-align: center !important;
          }
        }
        @media (max-width: 480px) {
          footer > div > div:first-child > div:first-child > div:last-child {
            flex-direction: column !important;
            align-items: center !important;
            text-align: center !important;
          }
        }
      `}</style>
    </footer>
  );
}