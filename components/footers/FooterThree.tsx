// components/footers/FooterThree.tsx
'use client';

import Link from "next/link";
import { useState } from "react";
import Logo from "@/components/headers/Logo";
import { useFooterData } from "./shared/useFooterData";
import { FooterSkeleton } from "./shared/FooterSkeleton";
import { FacebookIcon, InstagramIcon, TikTokIcon, PhoneIcon, EmailIcon, LocationIcon } from "./shared/FooterIcons";

// Define types for quick links and services
interface QuickLink {
  label: string;
  href: string;
}

interface ServiceLink {
  label: string;
  href: string;
}

export default function FooterThree() {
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
    locale,        // ✅ Added locale
    siteSlug,      // ✅ Added siteSlug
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

  // Stats data
  const stats = [
    { icon: "🏆", label: t("footer.trusted") || "Trusted", value: t("footer.by_thousands") || "By Thousands" },
    { icon: "⭐", label: t("footer.years") || "Years", value: `${aboutData?.years_in_operation || 20}+` },
    { icon: "🚗", label: t("footer.excellence") || "Excellence", value: "Premium" },
    { icon: "💼", label: t("footer.partners") || "Partners", value: "100+" },
  ];

  const quickLinks: QuickLink[] = [
    { label: t("header.home"), href: "/" },
    { label: t("header.about"), href: "/about" },
    { label: t("header.events"), href: "/events" },
    { label: t("header.contact"), href: "/contact" },
    { label: t("header.gallery"), href: "/gallery" },
  ];

  const services: ServiceLink[] = [
    { label: t("services.new_listings"), href: "/listings" },
    { label: t("services.used_listings"), href: "/listings" },
    { label: t("services.financing"), href: "/financing" },
    { label: t("services.service_center"), href: "/service" },
  ];

  return (
    <footer
      key={footerKey}
      suppressHydrationWarning
      style={{
        backgroundColor,
        color: textColor,
        padding: 0,
        transition: "all 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
        borderTop: `1px solid ${borderColor}`,
        fontFamily: "system-ui, -apple-system, sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Dynamic Background */}
      <div
        suppressHydrationWarning
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.03,
          backgroundImage: `radial-gradient(circle at 20% 50%, ${brandColor} 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
          pointerEvents: "none",
        }}
      />
      <div
        suppressHydrationWarning
        style={{
          position: "absolute",
          top: "-40%",
          right: "-10%",
          width: isSmallMobile ? "200px" : "500px",
          height: isSmallMobile ? "200px" : "500px",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${brandColor}12 0%, transparent 70%)`,
          pointerEvents: "none",
          filter: "blur(60px)",
        }}
      />

      <div
        style={{
          maxWidth: "1440px",
          margin: "0 auto",
          padding: isSmallMobile
            ? "32px 16px 20px"
            : isMobile
            ? "40px 20px 24px"
            : "56px 32px 28px",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Stats Bar */}
        <div
          suppressHydrationWarning
          style={{
            display: "grid",
            gridTemplateColumns: isSmallMobile
              ? "1fr 1fr"
              : isMobile
              ? "1fr 1fr 1fr"
              : "repeat(4, 1fr)",
            gap: isSmallMobile ? "12px" : "16px",
            padding: isSmallMobile
              ? "16px"
              : isMobile
              ? "20px 24px"
              : "24px 32px",
            background: `${textColor}04`,
            borderRadius: isSmallMobile ? "12px" : "16px",
            border: `1px solid ${borderColor}`,
            marginBottom: isSmallMobile ? "24px" : "32px",
            backdropFilter: "blur(10px)",
          }}
        >
          {stats.map((stat, index) => (
            <div
              key={index}
              style={{
                textAlign: "center",
                padding: isSmallMobile ? "8px" : "12px",
                borderRadius: "10px",
                transition: "all 0.3s ease",
                cursor: "default",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = `${textColor}06`;
                e.currentTarget.style.transform = "scale(1.02)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              <div style={{ fontSize: isSmallMobile ? "24px" : "28px", marginBottom: "4px" }}>
                {stat.icon}
              </div>
              <div
                style={{
                  fontSize: isSmallMobile ? "16px" : "18px",
                  fontWeight: "700",
                  color: textColor,
                  lineHeight: 1.2,
                }}
              >
                {stat.value}
              </div>
              <div
                style={{
                  fontSize: isSmallMobile ? "10px" : "11px",
                  color: subTextColor,
                  opacity: 0.5,
                  letterSpacing: "0.5px",
                  textTransform: "uppercase",
                }}
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isSmallMobile
              ? "1fr"
              : isMobile
              ? "1fr 1fr"
              : "1.4fr 1fr 1.2fr",
            gap: isSmallMobile ? "24px" : isMobile ? "28px" : "48px",
            paddingBottom: isSmallMobile ? "20px" : "24px",
            borderBottom: `1px solid ${borderColor}`,
          }}
        >
          {/* Column 1: Brand + Description */}
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: isSmallMobile ? "12px" : "16px",
                cursor: "pointer",
                marginBottom: isSmallMobile ? "12px" : "16px",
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
                    fontSize: isSmallMobile ? "18px" : "22px",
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
                      fontSize: isSmallMobile ? "10px" : "11px",
                      color: subTextColor,
                      opacity: 0.5,
                      letterSpacing: "0.5px",
                      textTransform: "uppercase",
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
                  fontSize: isSmallMobile ? "13px" : "14px",
                  lineHeight: isSmallMobile ? "1.7" : "1.8",
                  color: subTextColor,
                  opacity: 0.7,
                  margin: 0,
                  marginBottom: isSmallMobile ? "14px" : "18px",
                  transition: "opacity 0.3s ease",
                  cursor: "pointer",
                  maxWidth: "460px",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.7")}
              >
                {getDescription()}
              </p>
            </Link>

            {/* Social Icons */}
            <div style={{ display: "flex", gap: isSmallMobile ? "8px" : "10px" }}>
              {aboutData?.facebook && (
                <a
                  href={`https://www.facebook.com/${aboutData.facebook}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "38px",
                    height: "38px",
                    borderRadius: "10px",
                    background: `${textColor}06`,
                    color: textColor,
                    transition: "all 0.3s ease",
                    border: `1px solid ${borderColor}`,
                    textDecoration: "none",
                    opacity: 0.5,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#1877F2";
                    e.currentTarget.style.color = "#fff";
                    e.currentTarget.style.opacity = "1";
                    e.currentTarget.style.transform = "translateY(-3px) scale(1.05)";
                    e.currentTarget.style.boxShadow = "0 8px 24px rgba(24,119,242,0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = `${textColor}06`;
                    e.currentTarget.style.color = textColor;
                    e.currentTarget.style.opacity = "0.5";
                    e.currentTarget.style.transform = "translateY(0) scale(1)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <FacebookIcon size={16} />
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
                    width: "38px",
                    height: "38px",
                    borderRadius: "10px",
                    background: `${textColor}06`,
                    color: textColor,
                    transition: "all 0.3s ease",
                    border: `1px solid ${borderColor}`,
                    textDecoration: "none",
                    opacity: 0.5,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background =
                      "radial-gradient(circle at 30% 110%, #fdf497 0%, #fd5949 45%, #d6249f 60%, #285AEB 90%)";
                    e.currentTarget.style.color = "#fff";
                    e.currentTarget.style.opacity = "1";
                    e.currentTarget.style.transform = "translateY(-3px) scale(1.05)";
                    e.currentTarget.style.boxShadow = "0 8px 24px rgba(214,36,159,0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = `${textColor}06`;
                    e.currentTarget.style.color = textColor;
                    e.currentTarget.style.opacity = "0.5";
                    e.currentTarget.style.transform = "translateY(0) scale(1)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <InstagramIcon size={16} />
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
                    width: "38px",
                    height: "38px",
                    borderRadius: "10px",
                    background: `${textColor}06`,
                    color: textColor,
                    transition: "all 0.3s ease",
                    border: `1px solid ${borderColor}`,
                    textDecoration: "none",
                    opacity: 0.5,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#000";
                    e.currentTarget.style.color = "#fff";
                    e.currentTarget.style.opacity = "1";
                    e.currentTarget.style.transform = "translateY(-3px) scale(1.05)";
                    e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = `${textColor}06`;
                    e.currentTarget.style.color = textColor;
                    e.currentTarget.style.opacity = "0.5";
                    e.currentTarget.style.transform = "translateY(0) scale(1)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <TikTokIcon size={16} />
                </a>
              )}
            </div>
          </div>

          {/* Column 2: Navigation Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: isSmallMobile ? "12px" : "20px",
            }}
          >
            <div>
              <h4
                style={{
                  fontSize: "10px",
                  fontWeight: "700",
                  color: textColor,
                  margin: 0,
                  marginBottom: isSmallMobile ? "10px" : "14px",
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                  opacity: 0.3,
                }}
              >
                {t("footer.quick_links")}
              </h4>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: isSmallMobile ? "6px" : "8px",
                }}
              >
                {quickLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={getLocalizedHref(link.href)}
                    style={{
                      fontSize: isSmallMobile ? "13px" : "14px",
                      color: subTextColor,
                      textDecoration: "none",
                      opacity: 0.5,
                      transition: "all 0.3s ease",
                      display: "inline-block",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = "1";
                      e.currentTarget.style.color = textColor;
                      e.currentTarget.style.transform = "translateX(4px)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = "0.5";
                      e.currentTarget.style.color = subTextColor;
                      e.currentTarget.style.transform = "translateX(0)";
                    }}
                  >
                    {link.label}
                  </Link>
                ))}
                {hasEvents && (
                  <Link
                    href={getLocalizedHref(`/${locale}/${siteSlug}/events`)}
                    style={{
                      fontSize: isSmallMobile ? "13px" : "14px",
                      color: subTextColor,
                      textDecoration: "none",
                      opacity: 0.5,
                      transition: "all 0.3s ease",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = "1";
                      e.currentTarget.style.color = textColor;
                      e.currentTarget.style.transform = "translateX(4px)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = "0.5";
                      e.currentTarget.style.color = subTextColor;
                      e.currentTarget.style.transform = "translateX(0)";
                    }}
                  >
                    {t("header.events")}
                    <span
                      style={{
                        fontSize: "7px",
                        background: "#ef4444",
                        color: "#fff",
                        padding: "1px 6px",
                        borderRadius: "8px",
                        fontWeight: 600,
                        lineHeight: "1.4",
                      }}
                    >
                      NEW
                    </span>
                  </Link>
                )}
              </div>
            </div>

            <div>
              <h4
                style={{
                  fontSize: "10px",
                  fontWeight: "700",
                  color: textColor,
                  margin: 0,
                  marginBottom: isSmallMobile ? "10px" : "14px",
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                  opacity: 0.3,
                }}
              >
                {t("footer.our_services")}
              </h4>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: isSmallMobile ? "6px" : "8px",
                }}
              >
                {services.map((service) => (
                  <Link
                    key={service.label}
                    href={getLocalizedHref(service.href)}
                    style={{
                      fontSize: isSmallMobile ? "13px" : "14px",
                      color: subTextColor,
                      textDecoration: "none",
                      opacity: 0.5,
                      transition: "all 0.3s ease",
                      display: "inline-block",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = "1";
                      e.currentTarget.style.color = textColor;
                      e.currentTarget.style.transform = "translateX(4px)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = "0.5";
                      e.currentTarget.style.color = subTextColor;
                      e.currentTarget.style.transform = "translateX(0)";
                    }}
                  >
                    {service.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Column 3: Contact + Hours */}
          <div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: isSmallMobile ? "12px" : "16px",
              }}
            >
              {aboutData?.phone && (
                <a
                  href={`tel:${aboutData.phone}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    fontSize: isSmallMobile ? "13px" : "14px",
                    color: subTextColor,
                    textDecoration: "none",
                    opacity: 0.7,
                    transition: "opacity 0.3s ease",
                    padding: "4px 0",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.7")}
                >
                  <PhoneIcon size={16} />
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
                    fontSize: isSmallMobile ? "13px" : "14px",
                    color: subTextColor,
                    textDecoration: "none",
                    opacity: 0.7,
                    transition: "opacity 0.3s ease",
                    padding: "4px 0",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.7")}
                >
                  <EmailIcon size={16} />
                  {aboutData.email}
                </a>
              )}
              {aboutData?.address && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "10px",
                    fontSize: isSmallMobile ? "13px" : "14px",
                    color: subTextColor,
                    opacity: 0.6,
                    padding: "4px 0",
                  }}
                >
                  <LocationIcon size={16} />
                  <span>{aboutData.address}</span>
                </div>
              )}

              {/* Hours */}
              <div
                style={{
                  marginTop: isSmallMobile ? "4px" : "8px",
                  padding: isSmallMobile ? "12px 14px" : "14px 16px",
                  background: `${textColor}04`,
                  borderRadius: "10px",
                  border: `1px solid ${borderColor}`,
                }}
              >
                <h4
                  style={{
                    fontSize: "9px",
                    fontWeight: "700",
                    color: textColor,
                    margin: 0,
                    marginBottom: "8px",
                    letterSpacing: "1px",
                    textTransform: "uppercase",
                    opacity: 0.3,
                  }}
                >
                  {t("footer.hours") || "Hours"}
                </h4>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "auto 1fr",
                    gap: "3px 12px",
                    fontSize: isSmallMobile ? "11px" : "12px",
                    color: subTextColor,
                    opacity: 0.7,
                  }}
                >
                  <span>{isSmallMobile ? "Mon-Thu" : t("hours.mon_thu")}</span>
                  <span style={{ textAlign: "right" }}>{t("hours.mon_thu_time")}</span>
                  <span>{isSmallMobile ? "Fri" : t("hours.friday")}</span>
                  <span style={{ textAlign: "right" }}>{t("hours.friday_time")}</span>
                  <span>{isSmallMobile ? "Sat" : t("hours.saturday")}</span>
                  <span style={{ textAlign: "right" }}>{t("hours.saturday_time")}</span>
                  <span style={{ color: "#ef4444", fontWeight: "600" }}>
                    {isSmallMobile ? "Sun" : t("hours.sunday")}
                  </span>
                  <span style={{ textAlign: "right", color: "#ef4444" }}>
                    {t("hours.closed")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          suppressHydrationWarning
          style={{
            display: "flex",
            flexDirection: isSmallMobile ? "column" : "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingTop: isSmallMobile ? "16px" : "20px",
            gap: isSmallMobile ? "10px" : "0",
          }}
        >
          <span
            style={{
              fontSize: isSmallMobile ? "11px" : "12px",
              color: subTextColor,
              opacity: 0.3,
              letterSpacing: "0.2px",
            }}
          >
            {t("footer.copyright", { year: new Date().getFullYear() })}
          </span>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: isSmallMobile ? "12px" : "20px",
            }}
          >
            <Link
              href={getLocalizedHref("/privacy")}
              style={{
                fontSize: isSmallMobile ? "10px" : "11px",
                color: subTextColor,
                textDecoration: "none",
                opacity: 0.25,
                transition: "opacity 0.3s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.6")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.25")}
            >
              {t("footer.privacy") || "Privacy"}
            </Link>
            <Link
              href={getLocalizedHref("/terms")}
              style={{
                fontSize: isSmallMobile ? "10px" : "11px",
                color: subTextColor,
                textDecoration: "none",
                opacity: 0.25,
                transition: "opacity 0.3s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.6")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.25")}
            >
              {t("footer.terms") || "Terms"}
            </Link>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span
                style={{
                  fontSize: isSmallMobile ? "10px" : "11px",
                  color: subTextColor,
                  opacity: 0.2,
                }}
              >
                {t("footer.powered_by")}
              </span>
              <a
                href={getLocalizedHref("/")}
                style={{
                  fontSize: isSmallMobile ? "11px" : "12px",
                  color: textColor,
                  fontWeight: "600",
                  textDecoration: "none",
                  opacity: 0.4,
                  transition: "opacity 0.3s ease",
                  padding: "2px 8px",
                  borderRadius: "4px",
                  background: `${textColor}04`,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.4")}
              >
                {aboutData?.name || t("footer.brand_name")}
              </a>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          footer > div > div:nth-child(2) {
            grid-template-columns: 1fr 1fr !important;
            gap: 36px !important;
          }
          footer > div > div:nth-child(2) > div:first-child {
            grid-column: 1 / -1 !important;
          }
          footer > div > div:nth-child(2) > div:first-child p {
            max-width: 100% !important;
          }
        }
        @media (max-width: 768px) {
          footer > div > div:first-child {
            grid-template-columns: 1fr 1fr !important;
            gap: 12px !important;
          }
          footer > div > div:nth-child(2) {
            grid-template-columns: 1fr !important;
            gap: 28px !important;
          }
          footer > div > div:nth-child(2) > div:nth-child(2) {
            grid-template-columns: 1fr 1fr !important;
          }
          footer > div > div:last-child {
            flex-direction: column !important;
            text-align: center !important;
          }
        }
        @media (max-width: 480px) {
          footer > div > div:first-child {
            grid-template-columns: 1fr 1fr !important;
            gap: 10px !important;
          }
          footer > div > div:nth-child(2) > div:nth-child(2) {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </footer>
  );
}