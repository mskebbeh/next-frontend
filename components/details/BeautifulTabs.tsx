"use client";

import { Icon } from "@/components/common/Icon";
import { useAppTheme } from "@/hooks/useAppTheme";
import { hexToRgba, hasValidColor } from "@/lib/colorUtils";

interface BeautifulTabsProps {
  tabs: { id: string; label: string; count: number | null }[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isMobile?: boolean;
  showLabels?: boolean;
  showCounts?: boolean;
  showUnderline?: boolean;
  showIcons?: boolean;
  enableAnimation?: boolean;
  activeColor?: string;
}

export default function BeautifulTabs({
  tabs,
  activeTab,
  setActiveTab,
  isMobile = false,
  showLabels = true,
  showCounts = true,
  showUnderline = true,
  showIcons = true,
  enableAnimation = true,
  activeColor: propActiveColor,
}: BeautifulTabsProps) {
  const {
    siteColor,
    textMain,
    textSub,
    borderLine,
    isDarkMode,
    categoryColor,
    selectedCategory,
  } = useAppTheme();

  const hasCategorySelected =
    selectedCategory !== "all" &&
    selectedCategory !== null &&
    selectedCategory !== undefined;
  const hasValidCategoryColor =
    hasValidColor(categoryColor) && categoryColor !== siteColor;
  const shouldUseCategoryStyling = hasCategorySelected && hasValidCategoryColor;

  const activeColor =
    propActiveColor || (shouldUseCategoryStyling ? categoryColor : siteColor);

  const getTabIcon = (id: string): string => {
    const icons: Record<string, string> = {
      description: "fileText",
      amenities: "briefcase",
      specifications: "settings",
      photos: "image",
      events: "calendar",
      floorplans: "layers", // Added floor plan icon
    };
    return icons[id] || "fileText";
  };

  const getMobileLabel = (id: string, label: string): string => {
    if (id === "description") return "Desc";
    if (id === "specifications") return "Specs";
    if (id === "amenities") return "Amen";
    if (id === "photos") return "Photos";
    if (id === "events") return "Events";
    if (id === "floorplans") return "Floor";
    return label;
  };

  const getTransitionStyles = () => {
    if (!enableAnimation) {
      return { transition: "none" };
    }
    return { transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)" };
  };

  const getActiveBackground = () => {
    if (isDarkMode) {
      return shouldUseCategoryStyling
        ? hexToRgba(activeColor, 0.15)
        : "rgba(255,255,255,0.1)";
    }
    return "#ffffff";
  };

  const getActiveTextColor = () => {
    return activeColor;
  };

  const getActiveShadow = () => {
    if (isDarkMode) {
      return shouldUseCategoryStyling
        ? `0 2px 12px ${hexToRgba(activeColor, 0.15)}`
        : "0 2px 8px rgba(0,0,0,0.2)";
    }
    return shouldUseCategoryStyling
      ? `0 2px 12px ${hexToRgba(activeColor, 0.15)}`
      : "0 2px 8px rgba(0,0,0,0.08)";
  };

  const getCountBackground = (isActive: boolean) => {
    if (isActive) {
      return shouldUseCategoryStyling ? activeColor : siteColor;
    }
    return borderLine;
  };

  const getCountTextColor = (isActive: boolean) => {
    if (isActive) {
      return "#ffffff";
    }
    return textSub;
  };

  const getUnderlineColor = () => {
    return activeColor;
  };

  return (
    <div
      style={{
        display: "flex",
        gap: isMobile ? "2px" : "4px",
        padding: isMobile ? "3px" : "4px",
        background: isDarkMode
          ? shouldUseCategoryStyling
            ? hexToRgba(activeColor, 0.05)
            : "rgba(255,255,255,0.05)"
          : "#f1f5f9",
        borderRadius: "14px",
        border: `1px solid ${shouldUseCategoryStyling ? hexToRgba(activeColor, 0.1) : borderLine}`,
        marginBottom: isMobile ? "16px" : "24px",
        overflowX: "auto",
        flexWrap: "nowrap",
        scrollbarWidth: "none",
        msOverflowStyle: "none",
        position: "relative",
        transition: "border-color 0.3s ease, background 0.3s ease",
      }}
    >
      <style>{`
        .beautiful-tabs-container::-webkit-scrollbar {
          display: none;
        }
      `}</style>

      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const iconName = getTabIcon(tab.id);
        const displayLabel = isMobile
          ? getMobileLabel(tab.id, tab.label)
          : tab.label;

        const bgColor = isActive ? getActiveBackground() : "transparent";
        const textColor = isActive ? getActiveTextColor() : textSub;
        const fontWeight = isActive ? "600" : "500";
        const boxShadow = isActive ? getActiveShadow() : "none";
        const countBg = getCountBackground(isActive);
        const countColor = getCountTextColor(isActive);

        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: isMobile ? "4px" : "6px",
              padding: isMobile ? "6px 10px" : "8px 16px",
              borderRadius: "10px",
              border: "none",
              background: bgColor,
              color: textColor,
              fontSize: isMobile ? "0.7rem" : "0.8rem",
              fontWeight: fontWeight,
              cursor: "pointer",
              whiteSpace: "nowrap",
              flexShrink: 0,
              boxShadow: boxShadow,
              position: "relative",
              ...getTransitionStyles(),
            }}
          >
            {showIcons && (
              <Icon
                name={iconName}
                size={isMobile ? 14 : 16}
                color={isActive ? activeColor : textSub}
              />
            )}

            {showLabels && (
              <span
                style={{
                  fontSize: isMobile ? "0.7rem" : "0.8rem",
                }}
              >
                {displayLabel}
              </span>
            )}

            {showCounts &&
              tab.count !== null &&
              tab.count !== undefined &&
              tab.count > 0 && (
                <span
                  style={{
                    fontSize: isMobile ? "0.55rem" : "0.65rem",
                    padding: "1px 6px",
                    borderRadius: "12px",
                    background: countBg,
                    color: countColor,
                    fontWeight: "600",
                    marginLeft: "2px",
                    transition: "background 0.25s ease, color 0.25s ease",
                  }}
                >
                  {tab.count}
                </span>
              )}

            {showUnderline && isActive && (
              <div
                style={{
                  position: "absolute",
                  bottom: isMobile ? "-2px" : "-3px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: "60%",
                  height: isMobile ? "2px" : "3px",
                  background: getUnderlineColor(),
                  borderRadius: "2px",
                  ...getTransitionStyles(),
                }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
