// components/footers/FooterFour.tsx
'use client';

import Link from "next/link";
import Logo from "@/components/headers/Logo";
import { useFooterData } from "./shared/useFooterData";
import { FooterSkeleton } from "./shared/FooterSkeleton";
import { FacebookIcon, InstagramIcon, TikTokIcon, PhoneIcon, EmailIcon, LocationIcon } from "./shared/FooterIcons";

// Define types
interface QuickLink {
  label: string;
  href: string;
}

interface ServiceLink {
  label: string;
  href: string;
}

export default function FooterFour() {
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

  const quickLinks: QuickLink[] = [
    { label: t("header.home"), href: "/" },
    { label: t("header.about"), href: "/about" },
    { label: t("header.events"), href: "/events" },
    { label: t("header.contact"), href: "/contact" },
    { label: t("header.gallery"), href: "/gallery" },
    { label: t("header.listings"), href: "/listings" },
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
        transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
        borderTop: `1px solid ${borderColor}`,
        fontFamily: "system-ui, -apple-system, sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle Background Pattern */}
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
        {/* Main Content: Side-by-Side */}
        <div
          style={{
            display: "flex",
            flexDirection: isSmallMobile ? "column" : "row",
            gap: isSmallMobile ? "32px" : isMobile ? "40px" : "64px",
            alignItems: isSmallMobile ? "center" : "flex-start",
          }}
        >
          {/* LEFT: Brand & Description */}
          <div
            style={{
              flex: isSmallMobile ? "0 1 auto" : "0 0 38%",
              maxWidth: isSmallMobile ? "100%" : "480px",
              textAlign: isSmallMobile ? "center" : "left",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: isSmallMobile ? "12px" : "16px",
                cursor: "pointer",
                justifyContent: isSmallMobile ? "center" : "flex-start",
                marginBottom: isSmallMobile ? "16px" : "20px",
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
                    fontSize: isSmallMobile ? "20px" : "24px",
                    fontWeight: "700",
                    color: textColor,
                    lineHeight: 1.2,
                    letterSpacing: "-0.5px",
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
                  fontSize: isSmallMobile ? "14px" : "15px",
                  lineHeight: isSmallMobile ? "1.7" : "1.8",
                  color: subTextColor,
                  opacity: 0.7,
                  margin: 0,
                  marginBottom: isSmallMobile ? "16px" : "20px",
                  transition: "opacity 0.3s ease",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.7")}
              >
                {getDescription()}
              </p>
            </Link>

            {/* Social Icons */}
            <div
              style={{
                display: "flex",
                gap: isSmallMobile ? "10px" : "12px",
                justifyContent: isSmallMobile ? "center" : "flex-start",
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
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    background: `${textColor}08`,
                    color: textColor,
                    transition: "all 0.3s ease",
                    border: `1px solid ${borderColor}`,
                    textDecoration: "none",
                    opacity: 0.4,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#1877F2";
                    e.currentTarget.style.color = "#fff";
                    e.currentTarget.style.opacity = "1";
                    e.currentTarget.style.transform = "scale(1.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = `${textColor}08`;
                    e.currentTarget.style.color = textColor;
                    e.currentTarget.style.opacity = "0.4";
                    e.currentTarget.style.transform = "scale(1)";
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
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    background: `${textColor}08`,
                    color: textColor,
                    transition: "all 0.3s ease",
                    border: `1px solid ${borderColor}`,
                    textDecoration: "none",
                    opacity: 0.4,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background =
                      "radial-gradient(circle at 30% 110%, #fdf497 0%, #fd5949 45%, #d6249f 60%, #285AEB 90%)";
                    e.currentTarget.style.color = "#fff";
                    e.currentTarget.style.opacity = "1";
                    e.currentTarget.style.transform = "scale(1.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = `${textColor}08`;
                    e.currentTarget.style.color = textColor;
                    e.currentTarget.style.opacity = "0.4";
                    e.currentTarget.style.transform = "scale(1)";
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
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    background: `${textColor}08`,
                    color: textColor,
                    transition: "all 0.3s ease",
                    border: `1px solid ${borderColor}`,
                    textDecoration: "none",
                    opacity: 0.4,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#000";
                    e.currentTarget.style.color = "#fff";
                    e.currentTarget.style.opacity = "1";
                    e.currentTarget.style.transform = "scale(1.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = `${textColor}08`;
                    e.currentTarget.style.color = textColor;
                    e.currentTarget.style.opacity = "0.4";
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                >
                  <TikTokIcon size={16} />
                </a>
              )}
            </div>
          </div>

          {/* RIGHT: Contact Cards Grid */}
          <div
            style={{
              flex: 1,
              display: "grid",
              gridTemplateColumns: isSmallMobile
                ? "1fr"
                : isMobile
                ? "1fr 1fr"
                : "1fr 1fr",
              gap: isSmallMobile ? "16px" : isMobile ? "20px" : "24px",
              width: "100%",
            }}
          >
            {/* Card 1: Contact */}
            <div
              style={{
                background: `${textColor}04`,
                borderRadius: isSmallMobile ? "12px" : "16px",
                padding: isSmallMobile ? "16px" : "20px",
                border: `1px solid ${borderColor}`,
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = `${textColor}08`;
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = `${textColor}04`;
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <h4
                style={{
                  fontSize: "10px",
                  fontWeight: "700",
                  color: textColor,
                  margin: 0,
                  marginBottom: "12px",
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                  opacity: 0.3,
                }}
              >
                {t("footer.get_in_touch")}
              </h4>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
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
                    }}
                  >
                    <LocationIcon size={16} />
                    <span>{aboutData.address}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Card 2: Hours */}
            <div
              style={{
                background: `${textColor}04`,
                borderRadius: isSmallMobile ? "12px" : "16px",
                padding: isSmallMobile ? "16px" : "20px",
                border: `1px solid ${borderColor}`,
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = `${textColor}08`;
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = `${textColor}04`;
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <h4
                style={{
                  fontSize: "10px",
                  fontWeight: "700",
                  color: textColor,
                  margin: 0,
                  marginBottom: "12px",
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                  opacity: 0.3,
                }}
              >
                {t("footer.hours") || "Hours"}
              </h4>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  fontSize: isSmallMobile ? "12px" : "13px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    color: subTextColor,
                    opacity: 0.7,
                  }}
                >
                  <span>{isSmallMobile ? "Mon-Thu" : t("hours.mon_thu")}</span>
                  <span>{t("hours.mon_thu_time")}</span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    color: subTextColor,
                    opacity: 0.7,
                  }}
                >
                  <span>{isSmallMobile ? "Fri" : t("hours.friday")}</span>
                  <span>{t("hours.friday_time")}</span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    color: subTextColor,
                    opacity: 0.7,
                  }}
                >
                  <span>{isSmallMobile ? "Sat" : t("hours.saturday")}</span>
                  <span>{t("hours.saturday_time")}</span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    color: "#ef4444",
                    fontWeight: "600",
                    paddingTop: "6px",
                    borderTop: `1px solid ${borderColor}`,
                  }}
                >
                  <span>{isSmallMobile ? "Sun" : t("hours.sunday")}</span>
                  <span>{t("hours.closed")}</span>
                </div>
              </div>
            </div>

            {/* Card 3: Quick Links */}
            {!isSmallMobile && (
              <div
                style={{
                  background: `${textColor}04`,
                  borderRadius: isSmallMobile ? "12px" : "16px",
                  padding: isSmallMobile ? "16px" : "20px",
                  border: `1px solid ${borderColor}`,
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = `${textColor}08`;
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = `${textColor}04`;
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <h4
                  style={{
                    fontSize: "10px",
                    fontWeight: "700",
                    color: textColor,
                    margin: 0,
                    marginBottom: "12px",
                    letterSpacing: "1px",
                    textTransform: "uppercase",
                    opacity: 0.3,
                  }}
                >
                  {t("footer.quick_links")}
                </h4>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "6px 12px",
                  }}
                >
                  {quickLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={getLocalizedHref(link.href)}
                      style={{
                        fontSize: "13px",
                        color: subTextColor,
                        textDecoration: "none",
                        opacity: 0.5,
                        transition: "all 0.3s ease",
                        padding: "2px 0",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.opacity = "1";
                        e.currentTarget.style.color = textColor;
                        e.currentTarget.style.transform = "translateX(2px)";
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
                </div>
                {hasEvents && (
                  <Link
                    href={getLocalizedHref(`/${locale}/${siteSlug}/events`)}
                    style={{
                      fontSize: "13px",
                      color: subTextColor,
                      textDecoration: "none",
                      opacity: 0.5,
                      transition: "all 0.3s ease",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      marginTop: "4px",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = "1";
                      e.currentTarget.style.color = textColor;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = "0.5";
                      e.currentTarget.style.color = subTextColor;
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
                      }}
                    >
                      NEW
                    </span>
                  </Link>
                )}
              </div>
            )}

            {/* Card 4: Services */}
            {!isSmallMobile && (
              <div
                style={{
                  background: `${textColor}04`,
                  borderRadius: isSmallMobile ? "12px" : "16px",
                  padding: isSmallMobile ? "16px" : "20px",
                  border: `1px solid ${borderColor}`,
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = `${textColor}08`;
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = `${textColor}04`;
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <h4
                  style={{
                    fontSize: "10px",
                    fontWeight: "700",
                    color: textColor,
                    margin: 0,
                    marginBottom: "12px",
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
                    gap: "6px",
                  }}
                >
                  {services.map((service) => (
                    <Link
                      key={service.label}
                      href={getLocalizedHref(service.href)}
                      style={{
                        fontSize: "13px",
                        color: subTextColor,
                        textDecoration: "none",
                        opacity: 0.5,
                        transition: "all 0.3s ease",
                        padding: "2px 0",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.opacity = "1";
                        e.currentTarget.style.color = textColor;
                        e.currentTarget.style.transform = "translateX(2px)";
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
            )}
          </div>
        </div>

        {/* Copyright */}
        <div
          suppressHydrationWarning
          style={{
            marginTop: isSmallMobile ? "28px" : isMobile ? "36px" : "48px",
            paddingTop: isSmallMobile ? "16px" : "20px",
            borderTop: `1px solid ${borderColor}`,
            display: "flex",
            flexDirection: isSmallMobile ? "column" : "row",
            justifyContent: "space-between",
            alignItems: "center",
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

      <style>{`
        @media (max-width: 768px) {
          footer > div > div:first-child {
            flex-direction: column !important;
            align-items: center !important;
            gap: 32px !important;
          }
          footer > div > div:first-child > div:first-child {
            text-align: center !important;
            max-width: 100% !important;
            flex: 0 1 auto !important;
          }
          footer > div > div:first-child > div:first-child > div {
            justify-content: center !important;
          }
          footer > div > div:first-child > div:last-child {
            grid-template-columns: 1fr !important;
            gap: 16px !important;
          }
          footer > div > div:last-child {
            flex-direction: column !important;
            text-align: center !important;
          }
        }
        @media (max-width: 480px) {
          footer > div > div:first-child > div:first-child > div:first-child {
            flex-direction: column !important;
            align-items: center !important;
            text-align: center !important;
          }
          footer > div > div:last-child {
            margin-top: 24px !important;
          }
        }
      `}</style>
    </footer>
  );
}