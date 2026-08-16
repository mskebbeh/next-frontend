// components/footers/FooterDefault.tsx
'use client';

import Link from "next/link";
import { useState } from "react";
import Logo from "@/components/headers/Logo";
import { useFooterData } from "./shared/useFooterData";
import { FooterSkeleton } from "./shared/FooterSkeleton";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "./shared/FooterIcons";

// Define the type for quick links with optional isEvents
interface QuickLink {
  name: string;
  path: string;
  isEvents?: boolean;
}

export default function FooterDefault() {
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
    hasEvents,
    locale,
    siteSlug,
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

  // Now properly typed with QuickLink[]
  const quickLinks: QuickLink[] = [
    { name: t("header.about"), path: "/about" },
    { name: t("header.team"), path: "/team" },
    { name: t("header.gallery"), path: "/gallery" },
    { name: t("header.contact"), path: "/contact" },
  ];

  if (hasEvents) {
    quickLinks.push({
      name: t("header.events") || "Events",
      path: `/${locale}/${siteSlug}/events`,
      isEvents: true,
    });
  }

  const services = [
    { name: t("services.new_listings"), path: "/listings/" },
    { name: t("services.used_listings"), path: "/listings/" },
    { name: t("services.financing"), path: "/financing" },
    { name: t("services.service_center"), path: "/service" },
  ];

  const trustBadges = {
    years: `${aboutData?.years_in_operation || 20} ${t("footer.years")}`,
    excellence: t("footer.excellence"),
    trusted: t("footer.trusted"),
    byThousands: t("footer.by_thousands"),
  };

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
          top: isSmallMobile ? "-20%" : "-40%",
          right: isSmallMobile ? "-20%" : "-10%",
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
          bottom: isSmallMobile ? "-10%" : "-30%",
          left: isSmallMobile ? "-10%" : "-5%",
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
            ? "24px 12px 12px"
            : isMobile
            ? "30px 16px 16px"
            : "40px 24px 20px",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Top Bar with Trust Badges */}
        <div
          suppressHydrationWarning
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingBottom: isSmallMobile ? "16px" : "24px",
            borderBottom: `1px solid ${borderColor}`,
            flexWrap: "wrap",
            gap: isSmallMobile ? "12px" : "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: isSmallMobile ? "8px" : "16px",
              cursor: "pointer",
            }}
            onClick={handleBrandClick}
          >
            <Logo
              theme={themeForLogo}
              brandColor={shouldUseCategoryStyling ? brandColor : siteColor}
            />
          </div>

          <div
            suppressHydrationWarning
            style={{
              display: "flex",
              gap: isSmallMobile ? "8px" : isMobile ? "12px" : "24px",
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: isSmallMobile ? "4px" : "8px",
                padding: isSmallMobile ? "4px 10px" : "8px 16px",
                background: `${textColor}06`,
                borderRadius: "10px",
                border: `1px solid ${borderColor}`,
              }}
            >
              <span style={{ fontSize: isSmallMobile ? "14px" : "20px" }}>⭐</span>
              <div>
                <div
                  style={{
                    fontSize: isSmallMobile ? "10px" : isMobile ? "12px" : "14px",
                    fontWeight: "600",
                    color: textColor,
                  }}
                >
                  {isSmallMobile ? trustBadges.years.split(" ")[0] : trustBadges.years}
                </div>
                <div
                  style={{
                    fontSize: isSmallMobile ? "8px" : isMobile ? "9px" : "11px",
                    color: subTextColor,
                    opacity: 0.6,
                  }}
                >
                  {isSmallMobile ? "" : trustBadges.excellence}
                </div>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: isSmallMobile ? "4px" : "8px",
                padding: isSmallMobile ? "4px 10px" : "8px 16px",
                background: `${textColor}06`,
                borderRadius: "10px",
                border: `1px solid ${borderColor}`,
              }}
            >
              <span style={{ fontSize: isSmallMobile ? "14px" : "20px" }}>🏆</span>
              <div>
                <div
                  style={{
                    fontSize: isSmallMobile ? "10px" : isMobile ? "12px" : "14px",
                    fontWeight: "600",
                    color: textColor,
                  }}
                >
                  {isSmallMobile ? trustBadges.trusted.substring(0, 6) : trustBadges.trusted}
                </div>
                <div
                  style={{
                    fontSize: isSmallMobile ? "8px" : isMobile ? "9px" : "11px",
                    color: subTextColor,
                    opacity: 0.6,
                  }}
                >
                  {isSmallMobile ? "" : trustBadges.byThousands}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div
          suppressHydrationWarning
          style={{
            display: "grid",
            gridTemplateColumns: isSmallMobile
              ? "1fr"
              : isMobile
              ? "1fr 1fr"
              : "1.5fr 1fr 1fr 1.2fr",
            gap: isSmallMobile ? "20px" : isMobile ? "24px" : "40px",
            padding: isSmallMobile
              ? "20px 0 16px"
              : isMobile
              ? "24px 0 20px"
              : "40px 0 30px",
          }}
        >
          {/* Brand Description */}
          <div>
            <Link href={getLocalizedHref("/about")} style={{ textDecoration: "none" }}>
              <p
                style={{
                  fontSize: isSmallMobile ? "13px" : isMobile ? "14px" : "15px",
                  lineHeight: isSmallMobile ? "1.6" : "1.8",
                  color: subTextColor,
                  marginBottom: isSmallMobile ? "16px" : "24px",
                  transition: "color 0.3s ease",
                  cursor: "pointer",
                  opacity: 0.8,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = textColor)}
                onMouseLeave={(e) => (e.currentTarget.style.color = subTextColor)}
              >
                {getDescription()}
              </p>
            </Link>

            <div
              style={{
                display: "flex",
                gap: isSmallMobile ? "6px" : "10px",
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
                    width: isSmallMobile ? "32px" : isMobile ? "36px" : "40px",
                    height: isSmallMobile ? "32px" : isMobile ? "36px" : "40px",
                    borderRadius: "50%",
                    border: "none",
                    color: "#ffffff",
                    transition: "all 0.3s ease",
                    backgroundColor: "#1877F2",
                    textDecoration: "none",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#0d65d9";
                    e.currentTarget.style.transform = "scale(1.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#1877F2";
                    e.currentTarget.style.transform = "scale(1)";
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
                    width: isSmallMobile ? "32px" : isMobile ? "36px" : "40px",
                    height: isSmallMobile ? "32px" : isMobile ? "36px" : "40px",
                    borderRadius: "50%",
                    border: "none",
                    color: "#ffffff",
                    transition: "all 0.3s ease",
                    background:
                      "radial-gradient(circle at 30% 110%, #fdf497 0%, #fd5949 45%, #d6249f 60%, #285AEB 90%)",
                    textDecoration: "none",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "scale(1.1)";
                    e.currentTarget.style.opacity = "0.9";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.opacity = "1";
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
                    width: isSmallMobile ? "32px" : isMobile ? "36px" : "40px",
                    height: isSmallMobile ? "32px" : isMobile ? "36px" : "40px",
                    borderRadius: "50%",
                    border: "none",
                    color: "#ffffff",
                    transition: "all 0.3s ease",
                    backgroundColor: "#000000",
                    textDecoration: "none",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "scale(1.1)";
                    e.currentTarget.style.opacity = "0.8";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.opacity = "1";
                  }}
                >
                  <TikTokIcon size={isSmallMobile ? 14 : 18} />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          {!isSmallMobile && (
            <div>
              <h4
                style={{
                  fontSize: "12px",
                  fontWeight: "700",
                  color: textColor,
                  marginBottom: "20px",
                  letterSpacing: "1.5px",
                  textTransform: "uppercase",
                  opacity: 0.5,
                }}
              >
                {t("footer.quick_links")}
              </h4>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {quickLinks.map((link) => (
                  <li key={link.name} style={{ marginBottom: "12px" }}>
                    <Link
                      href={getLocalizedHref(link.path)}
                      style={{
                        color: subTextColor,
                        textDecoration: "none",
                        fontSize: isSmallMobile ? "12px" : "14px",
                        transition: "all 0.3s ease",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        opacity: 0.6,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.opacity = "1";
                        e.currentTarget.style.color = textColor;
                        e.currentTarget.style.transform = "translateX(4px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.opacity = "0.6";
                        e.currentTarget.style.color = subTextColor;
                        e.currentTarget.style.transform = "translateX(0)";
                      }}
                    >
                      <span style={{ opacity: 0.4 }}>→</span>
                      {link.name}
                      {link.isEvents && (
                        <span
                          style={{
                            fontSize: "7px",
                            background: "#ef4444",
                            color: "#fff",
                            padding: "1px 6px",
                            borderRadius: "8px",
                            fontWeight: 600,
                          }}
                        >
                          NEW
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Services */}
          {!isSmallMobile && (
            <div>
              <h4
                style={{
                  fontSize: "12px",
                  fontWeight: "700",
                  color: textColor,
                  marginBottom: "20px",
                  letterSpacing: "1.5px",
                  textTransform: "uppercase",
                  opacity: 0.5,
                }}
              >
                {t("footer.our_services")}
              </h4>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {services.map((service) => (
                  <li key={service.name} style={{ marginBottom: "12px" }}>
                    <Link
                      href={getLocalizedHref(service.path)}
                      style={{
                        color: subTextColor,
                        textDecoration: "none",
                        fontSize: isSmallMobile ? "12px" : "14px",
                        transition: "all 0.3s ease",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        opacity: 0.6,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.opacity = "1";
                        e.currentTarget.style.color = textColor;
                        e.currentTarget.style.transform = "translateX(4px)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.opacity = "0.6";
                        e.currentTarget.style.color = subTextColor;
                        e.currentTarget.style.transform = "translateX(0)";
                      }}
                    >
                      <span style={{ opacity: 0.4 }}>→</span>
                      {service.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Contact & Hours */}
          <div>
            <h4
              style={{
                fontSize: "12px",
                fontWeight: "700",
                color: textColor,
                marginBottom: isSmallMobile ? "12px" : "20px",
                letterSpacing: "1.5px",
                textTransform: "uppercase",
                opacity: 0.5,
              }}
            >
              {t("footer.get_in_touch")}
            </h4>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: isSmallMobile ? "10px" : "16px",
                marginBottom: isSmallMobile ? "16px" : "24px",
              }}
            >
              {aboutData?.address && (
                <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                  <span
                    style={{
                      color: shouldUseCategoryStyling ? brandColor : siteColor,
                      fontSize: isSmallMobile ? "16px" : "20px",
                      width: "24px",
                      textAlign: "center",
                      flexShrink: 0,
                    }}
                  >
                    📍
                  </span>
                  <span
                    style={{
                      color: subTextColor,
                      fontSize: isSmallMobile ? "12px" : "14px",
                      lineHeight: "1.6",
                    }}
                  >
                    {aboutData.address}
                  </span>
                </div>
              )}
              {aboutData?.phone && (
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span
                    style={{
                      color: shouldUseCategoryStyling ? brandColor : siteColor,
                      fontSize: isSmallMobile ? "14px" : "18px",
                      width: "24px",
                      textAlign: "center",
                      flexShrink: 0,
                    }}
                  >
                    📞
                  </span>
                  <a
                    href={`tel:${aboutData.phone}`}
                    style={{
                      color: subTextColor,
                      fontSize: isSmallMobile ? "12px" : "14px",
                      textDecoration: "none",
                      transition: "color 0.3s ease",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = textColor)}
                    onMouseLeave={(e) => (e.currentTarget.style.color = subTextColor)}
                  >
                    {aboutData.phone}
                  </a>
                </div>
              )}
              {aboutData?.email && (
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span
                    style={{
                      color: shouldUseCategoryStyling ? brandColor : siteColor,
                      fontSize: isSmallMobile ? "14px" : "18px",
                      width: "24px",
                      textAlign: "center",
                      flexShrink: 0,
                    }}
                  >
                    ✉️
                  </span>
                  <a
                    href={`mailto:${aboutData.email}`}
                    style={{
                      color: subTextColor,
                      fontSize: isSmallMobile ? "12px" : "14px",
                      textDecoration: "none",
                      transition: "color 0.3s ease",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = textColor)}
                    onMouseLeave={(e) => (e.currentTarget.style.color = subTextColor)}
                  >
                    {aboutData.email}
                  </a>
                </div>
              )}
            </div>

            <div
              style={{
                background: `${shouldUseCategoryStyling ? brandColor : siteColor}08`,
                borderRadius: isSmallMobile ? "10px" : "14px",
                padding: isSmallMobile ? "12px 14px" : "16px 20px",
                border: `1px solid ${borderColor}`,
              }}
            >
              {[
                { label: isSmallMobile ? "Mon-Thu" : t("hours.mon_thu"), time: t("hours.mon_thu_time") },
                { label: isSmallMobile ? "Fri" : t("hours.friday"), time: t("hours.friday_time") },
                { label: isSmallMobile ? "Sat" : t("hours.saturday"), time: t("hours.saturday_time") },
              ].map((item, index) => (
                <div
                  key={index}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingBottom: index < 2 ? "6px" : 0,
                    marginBottom: index < 2 ? "6px" : 0,
                    borderBottom: index < 2 ? `1px solid ${borderColor}` : "none",
                  }}
                >
                  <span
                    style={{
                      color: subTextColor,
                      fontSize: isSmallMobile ? "10px" : "13px",
                    }}
                  >
                    {item.label}
                  </span>
                  <span
                    style={{
                      color: textColor,
                      fontSize: isSmallMobile ? "9px" : "11px",
                      fontWeight: "500",
                    }}
                  >
                    {item.time}
                  </span>
                </div>
              ))}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: "6px",
                }}
              >
                <span
                  style={{
                    color: subTextColor,
                    fontSize: isSmallMobile ? "10px" : "13px",
                  }}
                >
                  {isSmallMobile ? "Sun" : t("hours.sunday")}
                </span>
                <span
                  style={{
                    color: "#ef4444",
                    fontSize: isSmallMobile ? "9px" : "12px",
                    fontWeight: "600",
                    background: "rgba(239, 68, 68, 0.12)",
                    padding: isSmallMobile ? "2px 8px" : "3px 14px",
                    borderRadius: "20px",
                  }}
                >
                  {t("hours.closed")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div
          suppressHydrationWarning
          style={{
            padding: isSmallMobile ? "10px 12px" : isMobile ? "12px 16px" : "16px 20px",
            backgroundColor:
              shouldUseCategoryStyling || !isDarkMode
                ? "rgba(0,0,0,0.12)"
                : isDarkMode
                ? "rgba(255,255,255,0.03)"
                : "rgba(0,0,0,0.06)",
            borderRadius: isSmallMobile ? "6px" : "8px",
            borderTop: `1px solid ${borderColor}`,
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "2px",
          }}
        >
          <span
            style={{
              color: subTextColor,
              fontSize: isSmallMobile ? "10px" : isMobile ? "12px" : "14px",
              opacity: 0.6,
            }}
          >
            {t("footer.copyright", { year: new Date().getFullYear() })}
          </span>
          <div
            style={{
              fontSize: isSmallMobile ? "9px" : isMobile ? "11px" : "13px",
              color: subTextColor,
              opacity: 0.6,
            }}
          >
            {t("footer.powered_by")}{" "}
            <a
              href={getLocalizedHref("/")}
              style={{
                color: textColor,
                fontWeight: "600",
                textDecoration: "none",
                transition: "opacity 0.3s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              {aboutData?.name || t("footer.brand_name")}
            </a>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          footer > div > div:nth-child(2) {
            grid-template-columns: 1fr 1fr !important;
            gap: 36px !important;
          }
        }
        @media (max-width: 768px) {
          footer > div > div:first-child {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 16px !important;
          }
          footer > div > div:nth-child(2) {
            grid-template-columns: 1fr 1fr !important;
            gap: 28px !important;
          }
          footer > div > div:nth-child(2) > div:first-child {
            grid-column: 1 / -1 !important;
          }
          footer > div > div:last-child {
            padding: 14px 16px !important;
          }
        }
        @media (max-width: 480px) {
          footer > div > div:nth-child(2) {
            grid-template-columns: 1fr !important;
            gap: 24px !important;
          }
          footer > div > div:last-child {
            padding: 12px 12px !important;
          }
        }
      `}</style>
    </footer>
  );
}