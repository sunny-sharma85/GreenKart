import React, { useEffect, useRef, useState } from "react";
import { ShoppingBag, Users, Star, Truck } from "lucide-react";
import "../styles/StatsBar.css";

const STATS_DATA = [
  {
    id: "products-sold",
    icon: ShoppingBag,
    value: 48500,
    suffix: "+",
    label: "Products Sold",
    subtext: "Across Electronics, Clothes & Grocery",
  },
  {
    id: "happy-shoppers",
    icon: Users,
    value: 19200,
    suffix: "+",
    label: "Happy Customers",
    subtext: "Repeat orders & verified buyers",
  },
  {
    id: "avg-rating",
    icon: Star,
    value: 4.8,
    decimals: 1,
    suffix: "★",
    label: "Average Rating",
    subtext: "Rated across catalog items",
  },
  {
    id: "dispatch-rate",
    icon: Truck,
    value: 99,
    suffix: "%",
    label: "On-Time Delivery",
    subtext: "Fast & reliable order fulfillment",
  },
];

const StatCounter = ({ stat, shouldStart }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const Icon = stat.icon;

  useEffect(() => {
    if (!shouldStart) return;

    let frameId;
    const duration = 1800; // thoda zyada time taaki last mein slow deceleration feel aaye
    const startTime = performance.now();
    const decimals = stat.decimals || 0;

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Quartic ease-out: shuru mein fast, last mein kaafi slow aur smooth settle
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = stat.value * eased;

      setDisplayValue(
        decimals > 0 ? Number(current.toFixed(decimals)) : Math.round(current)
      );

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      } else {
        setDisplayValue(stat.value);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [shouldStart, stat.value, stat.decimals]);

  const formattedNumber =
    stat.decimals > 0
      ? displayValue.toFixed(stat.decimals)
      : displayValue.toLocaleString("en-IN");

  return (
    <div className="stats-card">
      <div className="stats-card__icon" aria-hidden="true">
        <Icon size={26} strokeWidth={2} />
      </div>
      <div className="stats-card__number">
        {formattedNumber}
        <span>{stat.suffix}</span>
      </div>
      <div className="stats-card__label">{stat.label}</div>
      <p className="stats-card__subtext">{stat.subtext}</p>
    </div>
  );
};

const StatsBar = () => {
  const sectionRef = useRef(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasAnimated(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="stats-section" aria-labelledby="stats-heading">
      <div className="stats-section__inner">
        <div className="stats-section__header">
          <span className="stats-section__eyebrow">Our Impact</span>
          <h2 id="stats-heading" className="stats-section__title">
            Trusted by thousands of everyday shoppers
          </h2>
          <p className="stats-section__subtitle">
            Consistent quality across electronics, apparel, and daily essentials.
          </p>
        </div>

        <div className="stats-grid">
          {STATS_DATA.map((stat) => (
            <StatCounter key={stat.id} stat={stat} shouldStart={hasAnimated} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsBar;