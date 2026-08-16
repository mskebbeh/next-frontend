// components/footers/FooterTwo.tsx
'use client';

import Link from "next/link";
import Logo from "@/components/headers/Logo";
import { useFooterData } from "./shared/useFooterData";
import { FooterSkeleton } from "./shared/FooterSkeleton";
import {
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  PhoneIcon,
  EmailIcon,
  LocationIcon,
} from "./shared/FooterIcons";



export default function FooterTwo() {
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
          top: "-50%",
          right: "-5%",
          width: isSmallMobile ? "250px" : "600px",
          height: isSmallMobile ? "250px" : "600px",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${shouldUseCategoryStyling ? brandColor : siteColor}10 0%, transparent 70%)`,
          pointerEvents: "none",
        }}
      />
      <div
        suppressHydrationWarning
        style={{
          position: "absolute",
          bottom: "-40%",
          left: "-5%",
          width: isSmallMobile ? "200px" : "500px",
          height: isSmallMobile ? "200px" : "500px",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${shouldUseCategoryStyling ? brandColor : siteColor}06 0%, transparent 70%)`,
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          padding: isSmallMobile
            ? "40px 16px 20px"
            : isMobile
            ? "48px 20px 24px"
            : "64px 32px 28px",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* 3-Column Grid */}
        <div
          suppressHydrationWarning
          style={{
            display: "grid",
            gridTemplateColumns: isSmallMobile
              ? "1fr"
              : isMobile
              ? "1fr 1fr"
              : "2fr 1.5fr 1.5fr",
            gap: isSmallMobile ? "24px" : isMobile ? "28px" : "40px",
            padding: isSmallMobile
              ? "24px 16px"
              : isMobile
              ? "28px 24px"
              : "36px 32px",
            background:
              shouldUseCategoryStyling || !isDarkMode
                ? "rgba(255,255,255,0.04)"
                : isDarkMode
                ? "rgba(255,255,255,0.02)"
                : "rgba(0,0,0,0.03)",
            borderRadius: isSmallMobile ? "14px" : "18px",
            border: `1px solid ${borderColor}`,
            backdropFilter: "blur(12px)",
          }}
        >
          {/* Column 1: Brand */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: isSmallMobile ? "14px" : "18px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: isSmallMobile ? "12px" : "16px",
                cursor: "pointer",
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
                      fontSize: isSmallMobile ? "11px" : "13px",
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

            <Link href={getLocalizedHref("/about")} style={{ textDecoration: "none" }}>
              <p
                style={{
                  fontSize: isSmallMobile ? "13px" : isMobile ? "14px" : "15px",
                  lineHeight: isSmallMobile ? "1.6" : "1.8",
                  color: subTextColor,
                  margin: 0,
                  opacity: 0.7,
                  maxWidth: "500px",
                  transition: "color 0.3s ease",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = textColor)}
                onMouseLeave={(e) => (e.currentTarget.style.color = subTextColor)}
              >
                {getDescription()}
              </p>
            </Link>
          </div>

          {/* Column 2: Quick Links */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: isSmallMobile ? "10px" : "14px",
            }}
          >
            <h3
              style={{
                fontSize: isSmallMobile ? "14px" : isMobile ? "15px" : "17px",
                fontWeight: "600",
                color: textColor,
                margin: 0,
                letterSpacing: "0.3px",
                textTransform: "uppercase",
                opacity: 0.8,
              }}
            >
              {t("footer.quick_links")}
            </h3>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: isSmallMobile ? "6px" : "8px",
              }}
            >
              {[
                { label: t("header.home"), href: "/" },
                { label: t("header.events"), href: "/events" },
                { label: t("header.about"), href: "/about" },
                { label: t("header.contact"), href: "/contact" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={getLocalizedHref(link.href)}
                  style={{
                    fontSize: isSmallMobile ? "13px" : isMobile ? "14px" : "15px",
                    color: subTextColor,
                    textDecoration: "none",
                    opacity: 0.6,
                    transition: "all 0.3s ease",
                    padding: "4px 0",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = "1";
                    e.currentTarget.style.transform = "translateX(4px)";
                    e.currentTarget.style.color = textColor;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = "0.6";
                    e.currentTarget.style.transform = "translateX(0)";
                    e.currentTarget.style.color = subTextColor;
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Column 3: Contact & Social */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: isSmallMobile ? "12px" : "16px",
            }}
          >
            <h3
              style={{
                fontSize: isSmallMobile ? "14px" : isMobile ? "15px" : "17px",
                fontWeight: "600",
                color: textColor,
                margin: 0,
                letterSpacing: "0.3px",
                textTransform: "uppercase",
                opacity: 0.8,
              }}
            >
              {t("footer.get_in_touch")}
            </h3>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: isSmallMobile ? "6px" : "8px",
              }}
            >
              {aboutData?.address && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "10px",
                    fontSize: isSmallMobile ? "13px" : isMobile ? "14px" : "15px",
                    color: subTextColor,
                    opacity: 0.7,
                    padding: "4px 0",
                  }}
                >
                  <LocationIcon size={isSmallMobile ? 14 : 16} />
                  <span>{aboutData.address}</span>
                </div>
              )}
              {aboutData?.phone && (
                <a
                  href={`tel:${aboutData.phone}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    fontSize: isSmallMobile ? "13px" : isMobile ? "14px" : "15px",
                    color: subTextColor,
                    textDecoration: "none",
                    opacity: 0.7,
                    transition: "all 0.3s ease",
                    padding: "4px 0",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = "1";
                    e.currentTarget.style.color = textColor;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = "0.7";
                    e.currentTarget.style.color = subTextColor;
                  }}
                >
                  <PhoneIcon size={isSmallMobile ? 14 : 16} />
                  {aboutData.phone}
                </a>
              )}
              {aboutData?.email && (
                <a
                  href={`mailto:${aboutData.email}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    fontSize: isSmallMobile ? "13px" : isMobile ? "14px" : "15px",
                    color: subTextColor,
                    textDecoration: "none",
                    opacity: 0.7,
                    transition: "all 0.3s ease",
                    padding: "4px 0",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = "1";
                    e.currentTarget.style.color = textColor;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = "0.7";
                    e.currentTarget.style.color = subTextColor;
                  }}
                >
                  <EmailIcon size={isSmallMobile ? 14 : 16} />
                  {aboutData.email}
                </a>
              )}
            </div>

            {/* Social Icons */}
            <div
              style={{
                display: "flex",
                gap: isSmallMobile ? "8px" : "10px",
                marginTop: "4px",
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
                    width: isSmallMobile ? "38px" : "42px",
                    height: isSmallMobile ? "38px" : "42px",
                    borderRadius: "12px",
                    backgroundColor: `${textColor}06`,
                    color: textColor,
                    transition: "all 0.3s ease",
                    border: `1px solid ${borderColor}`,
                    textDecoration: "none",
                    opacity: 0.6,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#1877F2";
                    e.currentTarget.style.color = "#ffffff";
                    e.currentTarget.style.transform = "translateY(-3px)";
                    e.currentTarget.style.opacity = "1";
                    e.currentTarget.style.boxShadow = "0 8px 24px rgba(24,119,242,0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = `${textColor}06`;
                    e.currentTarget.style.color = textColor;
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.opacity = "0.6";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <FacebookIcon size={isSmallMobile ? 16 : 20} />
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
                    width: isSmallMobile ? "38px" : "42px",
                    height: isSmallMobile ? "38px" : "42px",
                    borderRadius: "12px",
                    backgroundColor: `${textColor}06`,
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
                    e.currentTarget.style.transform = "translateY(-3px)";
                    e.currentTarget.style.opacity = "1";
                    e.currentTarget.style.borderColor = "transparent";
                    e.currentTarget.style.boxShadow = "0 8px 24px rgba(214,36,159,0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = `${textColor}06`;
                    e.currentTarget.style.color = textColor;
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.opacity = "0.6";
                    e.currentTarget.style.borderColor = borderColor;
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <InstagramIcon size={isSmallMobile ? 16 : 20} />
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
                    width: isSmallMobile ? "38px" : "42px",
                    height: isSmallMobile ? "38px" : "42px",
                    borderRadius: "12px",
                    backgroundColor: `${textColor}06`,
                    color: textColor,
                    transition: "all 0.3s ease",
                    border: `1px solid ${borderColor}`,
                    textDecoration: "none",
                    opacity: 0.6,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#000000";
                    e.currentTarget.style.color = "#ffffff";
                    e.currentTarget.style.transform = "translateY(-3px)";
                    e.currentTarget.style.opacity = "1";
                    e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = `${textColor}06`;
                    e.currentTarget.style.color = textColor;
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.opacity = "0.6";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <TikTokIcon size={isSmallMobile ? 16 : 20} />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div
          suppressHydrationWarning
          style={{
            marginTop: isSmallMobile ? "20px" : "28px",
            padding: isSmallMobile
              ? "14px 16px"
              : isMobile
              ? "16px 20px"
              : "18px 24px",
            backgroundColor:
              shouldUseCategoryStyling || !isDarkMode
                ? "rgba(0,0,0,0.06)"
                : isDarkMode
                ? "rgba(255,255,255,0.02)"
                : "rgba(0,0,0,0.02)",
            borderRadius: isSmallMobile ? "10px" : "12px",
            borderTop: `1px solid ${borderColor}`,
            display: "flex",
            flexDirection: isSmallMobile ? "column" : "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: isSmallMobile ? "8px" : "0",
          }}
        >
          <span
            style={{
              color: subTextColor,
              fontSize: isSmallMobile ? "11px" : isMobile ? "12px" : "13px",
              opacity: 0.5,
              letterSpacing: "0.2px",
            }}
          >
            {t("footer.copyright", { year: new Date().getFullYear() })}
          </span>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: isSmallMobile ? "6px" : "10px",
            }}
          >
            <span
              style={{
                color: subTextColor,
                fontSize: isSmallMobile ? "10px" : "12px",
                opacity: 0.3,
              }}
            >
              {t("footer.powered_by")}
            </span>
            <a
              href={getLocalizedHref("/")}
              style={{
                color: textColor,
                fontWeight: "500",
                fontSize: isSmallMobile ? "11px" : "13px",
                textDecoration: "none",
                transition: "all 0.3s ease",
                opacity: 0.5,
                letterSpacing: "0.3px",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = "1";
                e.currentTarget.style.letterSpacing = "0.6px";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = "0.5";
                e.currentTarget.style.letterSpacing = "0.3px";
              }}
            >
              {aboutData?.name || t("footer.brand_name")}
            </a>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          footer > div > div:first-child {
            grid-template-columns: 1fr !important;
            padding: 24px 16px !important;
            gap: 24px !important;
          }
          footer > div > div:first-child > div:first-child {
            text-align: center !important;
            align-items: center !important;
          }
          footer > div > div:first-child > div:first-child p {
            text-align: center !important;
            max-width: 100% !important;
          }
          footer > div > div:first-child > div:nth-child(2) {
            text-align: center !important;
            align-items: center !important;
          }
          footer > div > div:first-child > div:last-child {
            text-align: center !important;
            align-items: center !important;
          }
          footer > div > div:last-child {
            flex-direction: column !important;
            text-align: center !important;
            padding: 14px 16px !important;
          }
        }
        @media (max-width: 480px) {
          footer > div > div:first-child {
            padding: 20px 12px !important;
          }
          footer > div > div:last-child {
            padding: 12px 12px !important;
          }
        }
      `}</style>
    </footer>
  );
}