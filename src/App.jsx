import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from "framer-motion";
import { 
  FaGithub, FaLinkedin, FaInstagram, 
  FaCloudSun, FaBatteryThreeQuarters, FaWifi, FaExpand, FaCompress 
} from "react-icons/fa"; 
import "./index.css";

const NumberBlock = ({ num }) => {
  return (
    <div style={{ position: "relative", overflow: "hidden", height: "1.1em" }}>
      <AnimatePresence mode="popLayout">
        <motion.span
          key={num}
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -50, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          style={{ display: "block" }}
        >
          {num}
        </motion.span>
      </AnimatePresence>
    </div>
  );
};

const App = () => {
  const [time, setTime] = useState(new Date());
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [is24Hour, setIs24Hour] = useState(false);
  
  // --- SYSTEM STATES ---
  const [batteryLevel, setBatteryLevel] = useState(null); // Start as null
  const [isBatterySupported, setIsBatterySupported] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // --- 3D TILT LOGIC ---
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseX = useSpring(x, { stiffness: 150, damping: 20 });
  const mouseY = useSpring(y, { stiffness: 150, damping: 20 });
  const rotateX = useTransform(mouseY, [-0.5, 0.5], ["15deg", "-15deg"]);
  const rotateY = useTransform(mouseX, [-0.5, 0.5], ["-15deg", "15deg"]);

  function handleMouseMove({ currentTarget, clientX, clientY }) {
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    x.set((clientX - left) / width - 0.5);
    y.set((clientY - top) / height - 0.5);
  }

  function handleMouseLeave() {
    x.set(0); y.set(0);
  }

  // --- SYSTEM DATA LOGIC ---
  useEffect(() => {
    // 1. Clock Timer
    const timer = setInterval(() => setTime(new Date()), 1000);

    // 2. Battery Status (Safe Check)
    if ('getBattery' in navigator) {
      setIsBatterySupported(true);
      navigator.getBattery().then((battery) => {
        setBatteryLevel(Math.round(battery.level * 100));
        battery.addEventListener('levelchange', () => {
          setBatteryLevel(Math.round(battery.level * 100));
        });
      });
    } else {
      setIsBatterySupported(false); // iPhone or unsupported browser
    }

    // 3. Network Status
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      clearInterval(timer);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((e) => console.log(e));
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  const formatNumber = (num) => num.toString().padStart(2, "0");
  const hoursRaw = time.getHours();
  const minutes = formatNumber(time.getMinutes());
  const seconds = formatNumber(time.getSeconds());

  let hours, ampm, greeting;
  if (hoursRaw < 12) greeting = "Good Morning, Loved Ones ❤️";
  else if (hoursRaw < 17) greeting = "Good Afternoon, Loved Ones ❤️";
  else if (hoursRaw < 22) greeting = "Good Evening, Loved Ones ❤️";
  else greeting = "Time to sleep, Loved Ones ❤️";

  if (is24Hour) {
    hours = formatNumber(hoursRaw);
    ampm = "";
  } else {
    hours = formatNumber(hoursRaw % 12 || 12);
    ampm = hoursRaw >= 12 ? "PM" : "AM";
  }

  const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const dateString = time.toLocaleDateString(undefined, dateOptions);

  return (
    <div 
        className={`app-container ${isDarkMode ? "dark-theme" : "light-theme"}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
    >
      <button className="btn-glass left-btn" onClick={() => setIs24Hour(!is24Hour)}>
        {is24Hour ? "24HR Mode" : "12HR Mode"}
      </button>
      <button className="btn-glass right-btn" onClick={() => setIsDarkMode(!isDarkMode)}>
        {isDarkMode ? "☀ Light Mode" : "☾ RGB"}
      </button>

      <motion.div
        className="glass-card"
        style={{ rotateX: rotateX, rotateY: rotateY }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <div className="greeting">{greeting}</div>

        <div className="time-container">
          <NumberBlock num={hours} />
          <span className="separator">:</span>
          <NumberBlock num={minutes} />
          <span className="separator">:</span>
          <NumberBlock num={seconds} />
          {!is24Hour && <span style={{fontSize: "1.5rem", marginLeft: "10px"}}>{ampm}</span>}
        </div>

        <div className="info-row">
            <div className="hud-badge"><span>{dateString}</span></div>
            
            <div className="hud-badge">
                <FaCloudSun /> <span>24°C</span>
            </div>

            {/* ONLY SHOW BATTERY IF SUPPORTED */}
            {isBatterySupported && batteryLevel !== null && (
              <div className={`hud-badge ${batteryLevel < 20 ? 'battery-low' : ''}`}>
                  <FaBatteryThreeQuarters /> <span>{batteryLevel}%</span>
              </div>
            )}

            <div className="hud-badge">
                <FaWifi className={isOnline ? "online" : "offline"} /> 
                <span>{isOnline ? "Online" : "Offline"}</span>
            </div>

             <button className="fullscreen-btn" onClick={toggleFullscreen} title="Toggle Fullscreen">
                {isFullscreen ? <FaCompress /> : <FaExpand />}
            </button>
        </div>
      </motion.div>

      <footer className="slim-footer">
        <div>Developed by <strong>Gaurav Kumar</strong></div>
        <div className="footer-right">
          <a href="https://github.com/gaurav7090" target="_blank" rel="noreferrer" className="social-icon"><FaGithub /></a>
          <a href="https://www.linkedin.com/in/gaurav-kumar-149b2a337/" target="_blank" rel="noreferrer" className="social-icon"><FaLinkedin /></a>
          <a href="https://www.instagram.com/_its_gaurav_7_?igsh=MWhjc3YyOHVoMXZ4ZQ==" target="_blank" rel="noreferrer" className="social-icon"><FaInstagram /></a>
        </div>
      </footer>
    </div>
  );
};

export default App;