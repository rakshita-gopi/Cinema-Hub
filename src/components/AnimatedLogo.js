import React from "react";
import "./AnimatedLogo.css";

function AnimatedLogo({ size = "lg", showText = true }) {
  return (
    <div className={`animated-logo animated-logo--${size}`}>
      <div className="logo-clapper" aria-hidden="true">
        <div className="clapper-top">
          <span className="stripe" />
          <span className="stripe" />
          <span className="stripe" />
          <span className="stripe" />
          <span className="stripe" />
        </div>
        <div className="clapper-bottom" />
        <div className="logo-glow" />
      </div>
      {showText && <span className="logo-text">CinemaHub</span>}
    </div>
  );
}

export default AnimatedLogo;
