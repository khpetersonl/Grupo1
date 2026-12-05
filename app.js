/* ==========================================================================
   EcoBov · Pitch Deck Interactivo Agrotech
   Lógica de navegación Keynote, estados del robot e interacciones por lámina
   ========================================================================== */

(function () {
  "use strict";

  const TOTAL_SLIDES = 6;
  let currentSlide = 0;

  // DOM References
  const slides = Array.from(document.querySelectorAll(".slide"));
  const navPills = Array.from(document.querySelectorAll(".nav-pill"));
  const dockDots = Array.from(document.querySelectorAll(".dock-dot"));
  const gotoButtons = Array.from(document.querySelectorAll("[data-goto]"));
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const progressFill = document.getElementById("progressFill");
  const slideCounter = document.getElementById("slideCounter");
  const fullscreenBtn = document.getElementById("fullscreenBtn");

  // --------------------------------------------------------------------------
  // 1. Mount Reusable Robot SVGs into Slides 1, 4 & 6
  // --------------------------------------------------------------------------
  const robotTemplate = document.getElementById("robot-svg-template");

  function mountRobot(containerId, initialMode) {
    const mount = document.getElementById(containerId);
    if (!mount || !robotTemplate) return null;
    const fragment = robotTemplate.content.cloneNode(true);
    const svg = fragment.querySelector(".robot-svg");
    if (svg) svg.setAttribute("data-mode", initialMode || "animal");
    // Prepend so hotspot overlays in Slide 4 stay above the SVG
    mount.prepend(fragment);
    return mount.querySelector(".robot-svg");
  }

  const heroRobotSvg = mountRobot("heroRobotMount", "animal");
  const explorerRobotSvg = mountRobot("explorerRobotMount", "nav");
  const closingRobotSvg = mountRobot("closingRobotMount", "methane");

  // --------------------------------------------------------------------------
  // 2. Slide Navigation Engine (Buttons, Dots, Keyboard & Swipe)
  // --------------------------------------------------------------------------
  function goToSlide(index) {
    const target = Math.max(0, Math.min(TOTAL_SLIDES - 1, index));
    if (target === currentSlide && slides[target].classList.contains("is-active")) return;

    currentSlide = target;

    slides.forEach((slide, idx) => {
      slide.classList.remove("is-active", "is-prev");
      if (idx === currentSlide) {
        slide.classList.add("is-active");
      } else if (idx < currentSlide) {
        slide.classList.add("is-prev");
      }
    });

    navPills.forEach((pill, idx) => {
      pill.classList.toggle("is-active", idx === currentSlide);
    });

    dockDots.forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === currentSlide);
    });

    if (prevBtn) prevBtn.disabled = currentSlide === 0;
    if (nextBtn) nextBtn.disabled = currentSlide === TOTAL_SLIDES - 1;

    const pct = ((currentSlide + 1) / TOTAL_SLIDES) * 100;
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (slideCounter) {
      slideCounter.textContent = `0${currentSlide + 1} / 0${TOTAL_SLIDES}`;
    }
  }

  gotoButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-goto"));
      if (!Number.isNaN(idx)) goToSlide(idx);
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => goToSlide(currentSlide - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", () => goToSlide(currentSlide + 1));
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener("click", toggleFullscreen);
  }

  // Keyboard Navigation
  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    if (e.key === "ArrowRight" || e.key === "PageDown") {
      e.preventDefault();
      goToSlide(currentSlide + 1);
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      goToSlide(currentSlide - 1);
    } else if (e.key === " ") {
      // Allow Space only when not focusing a button directly
      if (tag !== "BUTTON") {
        e.preventDefault();
        goToSlide(currentSlide + 1);
      }
    } else if (e.key >= "1" && e.key <= "6") {
      goToSlide(Number(e.key) - 1);
    } else if (e.key.toLowerCase() === "f") {
      toggleFullscreen();
    }
  });

  // Touch Swipe Navigation
  let touchStartX = 0;
  document.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );
  document.addEventListener(
    "touchend",
    (e) => {
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 65) {
        if (deltaX < 0) goToSlide(currentSlide + 1);
        else goToSlide(currentSlide - 1);
      }
    },
    { passive: true }
  );

  // --------------------------------------------------------------------------
  // 3. Slide 1: Live Robot Mode Switcher
  // --------------------------------------------------------------------------
  const MODE_DATA = {
    clean: {
      badge: "Limpieza",
      telemetry: "<strong>Estado:</strong> Barrido autónomo de piso y purificación de aire activa.",
      led: "LED: Cian intenso continuo",
      topChip: "Módulo Inferior: Aspirado 98%",
      bottomChip: "Calidad de Aire: Óptima"
    },
    methane: {
      badge: "Captura de Metano",
      telemetry: "<strong>Estado:</strong> Captando CH₄ y canalizando reserva hacia el invernadero.",
      led: "LED: Pulso cian de succión",
      topChip: "Flujo CH₄: 2.4 L/min activo",
      bottomChip: "Enlace Invernadero: Transfiriendo"
    },
    animal: {
      badge: "Cuidado Animal",
      telemetry: "<strong>Estado:</strong> Monitoreo térmico suave · Sin estrés para el ganado.",
      led: "LED: Turquesa estable",
      topChip: "Sensor Térmico: 38.5 °C Óptimo",
      bottomChip: "Bienestar Hato: Normal"
    },
    nav: {
      badge: "Navegación Autónoma",
      telemetry: "<strong>Estado:</strong> Mapeo espacial y evasión segura de animales en curso.",
      led: "LED: Barrido direccional",
      topChip: "Visión + LiDAR: Ruta libre",
      bottomChip: "Velocidad Segura: 0.6 m/s"
    }
  };

  const heroStage = document.getElementById("heroStage");
  const modeButtons = Array.from(document.querySelectorAll("[data-robot-mode]"));
  const heroModeBadge = document.getElementById("heroModeBadge");
  const heroTelemetryText = document.getElementById("heroTelemetryText");
  const heroLedState = document.getElementById("heroLedState");
  const heroTopChip = document.getElementById("heroTopChip");
  const heroBottomChip = document.getElementById("heroBottomChip");

  function setHeroMode(mode) {
    const info = MODE_DATA[mode] || MODE_DATA.animal;
    if (heroRobotSvg) heroRobotSvg.setAttribute("data-mode", mode);
    if (heroStage) heroStage.setAttribute("data-mode", mode);

    modeButtons.forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-robot-mode") === mode);
    });

    if (heroModeBadge) heroModeBadge.textContent = info.badge;
    if (heroTelemetryText) heroTelemetryText.innerHTML = info.telemetry;
    if (heroLedState) heroLedState.textContent = info.led;
    if (heroTopChip) heroTopChip.textContent = info.topChip;
    if (heroBottomChip) heroBottomChip.textContent = info.bottomChip;
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setHeroMode(btn.getAttribute("data-robot-mode"));
    });
  });

  // --------------------------------------------------------------------------
  // 4. Slide 2: Expandable Problem Cards
  // --------------------------------------------------------------------------
  const problemCards = Array.from(document.querySelectorAll(".problem-card"));
  problemCards.forEach((card) => {
    card.addEventListener("click", () => {
      card.classList.toggle("is-expanded");
    });
  });

  // --------------------------------------------------------------------------
  // 5. Slide 3: User Personas & Interactive Greenhouse Ecosystem
  // --------------------------------------------------------------------------
  const PERSONAS = [
    {
      title: "Ganaderos y Productores",
      needs: [
        "Reducir costos de limpieza manual y consumo eléctrico.",
        "Detectar fiebre o estrés térmico temprano en cada animal.",
        "Operación simple y confiable sin complejidad técnica."
      ]
    },
    {
      title: "Administradores de Granjas Sostenibles",
      needs: [
        "Convertir emisiones de metano en energía aprovechable y medible.",
        "Trazabilidad diaria de huella de carbono evitada (CO₂e).",
        "Integración limpia con sistemas de invernadero y bioenergía."
      ]
    },
    {
      title: "Operadores Agropecuarios",
      needs: [
        "Recibir alertas claras en tiempo real sobre temperatura o higiene.",
        "Convivencia segura entre robot y ganado sin obstaculizar labores.",
        "Mantenimiento rápido mediante acople automático en estación."
      ]
    }
  ];

  const personaBtns = Array.from(document.querySelectorAll(".persona-btn"));
  const personaTitle = document.getElementById("personaTitle");
  const personaNeeds = document.getElementById("personaNeeds");

  personaBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-persona"));
      const data = PERSONAS[idx];
      if (!data) return;

      personaBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      if (personaTitle) personaTitle.textContent = data.title;
      if (personaNeeds) {
        personaNeeds.innerHTML = data.needs.map((n) => `<li>${n}</li>`).join("");
      }
    });
  });

  const ECO_NODES = [
    {
      title: "1. Robot EcoBov en Zona Ganadera",
      desc: "Patrulla autónomamente entre el ganado, limpia el suelo, mide temperatura corporal y aspira concentraciones de metano sin causar estrés.",
      badge: "Captura directa"
    },
    {
      title: "2. Estación Central de Acoplamiento",
      desc: "Al completar su ronda, el robot se acopla automáticamente para transferir el metano almacenado y recargar sus baterías.",
      badge: "Transferencia CH₄"
    },
    {
      title: "3. Conversor a Combustible y Energía",
      desc: "El sistema conectado al invernadero procesa el metano capturado y lo transforma en biogás combustible y electricidad limpia.",
      badge: "Bioenergía"
    },
    {
      title: "4. Energía de Retorno al Invernadero",
      desc: "La energía generada alimenta la climatización, ventilación, iluminación del recinto y la propia estación de carga del robot.",
      badge: "Ciclo circular"
    }
  ];

  const ecoNodes = Array.from(document.querySelectorAll(".eco-node"));
  const ecoNodeTitle = document.getElementById("ecoNodeTitle");
  const ecoNodeDesc = document.getElementById("ecoNodeDesc");
  const ecoNodeBadge = document.getElementById("ecoNodeBadge");
  const ecoSvg = document.getElementById("ecoSvg");
  const ecoFlowToggle = document.getElementById("ecoFlowToggle");
  const ecoFlowLabel = document.getElementById("ecoFlowLabel");

  ecoNodes.forEach((node) => {
    node.addEventListener("click", () => {
      const idx = Number(node.getAttribute("data-eco-node"));
      const data = ECO_NODES[idx];
      if (!data) return;

      ecoNodes.forEach((n) => n.classList.toggle("is-selected", n === node));
      if (ecoNodeTitle) ecoNodeTitle.textContent = data.title;
      if (ecoNodeDesc) ecoNodeDesc.textContent = data.desc;
      if (ecoNodeBadge) ecoNodeBadge.textContent = data.badge;
    });
  });

  if (ecoFlowToggle && ecoSvg) {
    ecoFlowToggle.addEventListener("click", () => {
      const flowing = ecoSvg.classList.toggle("is-flowing");
      ecoFlowToggle.classList.toggle("is-active", flowing);
      if (ecoFlowLabel) {
        ecoFlowLabel.textContent = flowing ? "Flujo activo (Pausar)" : "Simular Metano → Energía";
      }
    });
  }

  // --------------------------------------------------------------------------
  // 6. Slide 4: Hardware & Sensors Explorer
  // --------------------------------------------------------------------------
  const HOTSPOTS_ORDER = ["camera", "thermal", "screen", "methane", "cleaner"];
  const HOTSPOTS = {
    camera: {
      num: "01",
      title: "Cámaras y sensores de ubicación/navegación",
      desc: "Sistema de visión artificial y sensores de proximidad/mapeo espacial ubicados en el cabezal y la base que permiten al robot ubicarse con precisión dentro del invernadero, trazar rutas y esquivar animales u obstáculos sin estresarlos.",
      tags: ["Visión artificial superior", "Mapeo SLAM en invernadero", "Evasión suave sin estrés"],
      location: "Ubicación: Cabezal superior y base móvil",
      robotMode: "nav",
      ring: { cx: 198, cy: 57, r: 34 }
    },
    thermal: {
      num: "02",
      title: "Termómetro y sensores térmicos",
      desc: "Miden la temperatura del ambiente del recinto y detectan variaciones térmicas tempranas en los animales para alertar cuadros de estrés térmico o fiebre y cuidar su bienestar.",
      tags: ["Lectura infrarroja sin contacto", "Precisión ±0.2 °C", "Alerta temprana al ganadero"],
      location: "Ubicación: Módulo óptico-térmico frontal",
      robotMode: "animal",
      ring: { cx: 242, cy: 72, r: 22 }
    },
    screen: {
      num: "03",
      title: "Pantalla expresiva e interfaz IA",
      desc: "Comunica visualmente los estados operativos del robot mediante gestos digitales claros y mantiene una apariencia amigable y no invasiva frente al ganado.",
      tags: ["Rostro digital adaptable", "Baja perturbación animal", "Estado operativo visible"],
      location: "Ubicación: Panel frontal del cabezal",
      robotMode: "animal",
      ring: { cx: 198, cy: 114, r: 58 }
    },
    methane: {
      num: "04",
      title: "Sistema de recolección de metano + conexión al invernadero",
      desc: "Captura el gas metano generado por las vacas en el corral, lo comprime de forma segura y se acopla a la estación del invernadero para convertirlo en combustible y energía.",
      tags: ["Anillos LED indicadores de carga", "Acople rápido en estación", "Conversión CH₄ → Energía"],
      location: "Ubicación: Flancos laterales y puerto posterior",
      robotMode: "methane",
      ring: { cx: 275, cy: 242, r: 35 }
    },
    cleaner: {
      num: "05",
      title: "Módulo cilíndrico de limpieza",
      desc: "Sistema inferior de barrido, succión y purificación ambiental que mantiene el suelo libre de residuos y reduce olores y humedad de forma autónoma.",
      tags: ["Higienización continua", "Reducción de amoníaco", "Tracción silenciosa en corral"],
      location: "Ubicación: Base inferior entre ruedas",
      robotMode: "clean",
      ring: { cx: 182, cy: 360, r: 46 }
    }
  };

  let activeHotspot = "camera";
  const hotspotPins = Array.from(document.querySelectorAll(".hotspot-pin"));
  const compPills = Array.from(document.querySelectorAll(".comp-pill"));
  const specNum = document.getElementById("specNum");
  const specTitle = document.getElementById("specTitle");
  const specDesc = document.getElementById("specDesc");
  const specTags = document.getElementById("specTags");
  const specLocation = document.getElementById("specLocation");
  const nextCompBtn = document.getElementById("nextCompBtn");

  function selectHotspot(key) {
    const info = HOTSPOTS[key];
    if (!info) return;
    activeHotspot = key;

    hotspotPins.forEach((pin) => {
      pin.classList.toggle("is-active", pin.getAttribute("data-hotspot") === key);
    });
    compPills.forEach((pill) => {
      pill.classList.toggle("is-active", pill.getAttribute("data-hotspot") === key);
    });

    if (explorerRobotSvg) {
      explorerRobotSvg.setAttribute("data-mode", info.robotMode);
      const focusGroup = explorerRobotSvg.querySelector(".explorer-focus-ring");
      const focusCircle = focusGroup && focusGroup.querySelector("circle");
      if (focusGroup && focusCircle && info.ring) {
        focusGroup.style.display = "block";
        focusCircle.setAttribute("cx", String(info.ring.cx));
        focusCircle.setAttribute("cy", String(info.ring.cy));
        focusCircle.setAttribute("r", String(info.ring.r));
      }
    }

    if (specNum) specNum.textContent = info.num;
    if (specTitle) specTitle.textContent = info.title;
    if (specDesc) specDesc.textContent = info.desc;
    if (specLocation) specLocation.textContent = info.location;
    if (specTags) {
      specTags.innerHTML = info.tags.map((t) => `<span class="spec-tag">${t}</span>`).join("");
    }
  }

  hotspotPins.forEach((pin) => {
    pin.addEventListener("click", () => selectHotspot(pin.getAttribute("data-hotspot")));
  });
  compPills.forEach((pill) => {
    pill.addEventListener("click", () => selectHotspot(pill.getAttribute("data-hotspot")));
  });
  if (nextCompBtn) {
    nextCompBtn.addEventListener("click", () => {
      const idx = HOTSPOTS_ORDER.indexOf(activeHotspot);
      const nextKey = HOTSPOTS_ORDER[(idx + 1) % HOTSPOTS_ORDER.length];
      selectHotspot(nextKey);
    });
  }
  selectHotspot("camera");

  // --------------------------------------------------------------------------
  // 7. Slide 5: Operational Flow & Dynamic Impact Simulator
  // --------------------------------------------------------------------------
  const flowSteps = Array.from(document.querySelectorAll(".flow-step"));
  const cyclePlayBtn = document.getElementById("cyclePlayBtn");
  const cyclePlayLabel = document.getElementById("cyclePlayLabel");
  let activeFlowIdx = 0;
  let flowTimer = null;

  function setFlowStep(idx) {
    activeFlowIdx = idx;
    flowSteps.forEach((step, i) => {
      step.classList.toggle("is-active", i === activeFlowIdx);
    });
  }

  flowSteps.forEach((step) => {
    step.addEventListener("click", () => {
      setFlowStep(Number(step.getAttribute("data-flow")));
    });
  });

  function stopFlowCycle() {
    if (flowTimer) {
      clearInterval(flowTimer);
      flowTimer = null;
    }
    if (cyclePlayBtn) cyclePlayBtn.classList.remove("is-active");
    if (cyclePlayLabel) cyclePlayLabel.textContent = "Reproducir ciclo";
  }

  if (cyclePlayBtn) {
    cyclePlayBtn.addEventListener("click", () => {
      if (flowTimer) {
        stopFlowCycle();
      } else {
        cyclePlayBtn.classList.add("is-active");
        if (cyclePlayLabel) cyclePlayLabel.textContent = "Pausar ciclo";
        flowTimer = setInterval(() => {
          setFlowStep((activeFlowIdx + 1) % flowSteps.length);
        }, 1600);
      }
    });
  }

  // Impact Simulator Calculation
  const cowsSlider = document.getElementById("cowsSlider");
  const shiftsSlider = document.getElementById("shiftsSlider");
  const cowsValue = document.getElementById("cowsValue");
  const shiftsValue = document.getElementById("shiftsValue");
  const kpiMethane = document.getElementById("kpiMethane");
  const kpiCo2 = document.getElementById("kpiCo2");
  const kpiEnergy = document.getElementById("kpiEnergy");
  const kpiAutonomy = document.getElementById("kpiAutonomy");
  const kpiThermal = document.getElementById("kpiThermal");
  const kpiHygiene = document.getElementById("kpiHygiene");
  const barMethane = document.getElementById("barMethane");
  const barEnergy = document.getElementById("barEnergy");
  const barThermal = document.getElementById("barThermal");

  function updateSimulator() {
    if (!cowsSlider || !shiftsSlider) return;
    const cows = Number(cowsSlider.value);
    const shifts = Number(shiftsSlider.value);

    if (cowsValue) cowsValue.textContent = `${cows} vacas`;
    if (shiftsValue) shiftsValue.textContent = `${shifts} ${shifts === 1 ? "turno" : "turnos"} / día`;

    // Realistic illustrative agrotech model:
    // ~0.11 kg recoverable CH4/cow/shift factor scaled cleanly across 1-3 shifts
    const shiftEfficiency = shifts === 1 ? 0.14 : shifts === 2 ? 0.22 : 0.28;
    const methaneKg = cows * shiftEfficiency;
    const co2eKg = Math.round(methaneKg * 28);
    // ~6.2 kWh thermal+electric equivalent per kg captured CH4 in greenhouse CHP/fuel unit
    const energyKwh = Math.round(methaneKg * 6.2);
    const autonomyPct = Math.min(100, Math.round((energyKwh / Math.max(40, cows * 1.75)) * 100));
    const thermalStability = Math.min(98, 72 + shifts * 7 + Math.round(cows / 50));

    if (kpiMethane) kpiMethane.textContent = `${methaneKg.toFixed(1)} kg`;
    if (kpiCo2) kpiCo2.textContent = `≈ ${co2eKg} kg CO₂e evitados/día`;
    if (kpiEnergy) kpiEnergy.textContent = `${energyKwh} kWh`;
    if (kpiAutonomy) kpiAutonomy.textContent = `Cubre ~${autonomyPct}% del invernadero`;
    if (kpiThermal) kpiThermal.textContent = `${thermalStability}%`;
    if (kpiHygiene) {
      kpiHygiene.textContent =
        shifts >= 2 ? "Confort animal e higiene óptima" : "Cobertura básica recomendada";
    }

    if (barMethane) barMethane.style.width = `${Math.min(100, (methaneKg / 70) * 100)}%`;
    if (barEnergy) barEnergy.style.width = `${Math.min(100, (energyKwh / 420) * 100)}%`;
    if (barThermal) barThermal.style.width = `${thermalStability}%`;
  }

  if (cowsSlider) cowsSlider.addEventListener("input", updateSimulator);
  if (shiftsSlider) shiftsSlider.addEventListener("input", updateSimulator);
  updateSimulator();

  // --------------------------------------------------------------------------
  // 8. Slide 6: Ambient Robot Cycle on Closing Showcase
  // --------------------------------------------------------------------------
  const CLOSING_MODES = ["methane", "animal", "clean", "nav"];
  let closingModeIdx = 0;
  if (closingRobotSvg) {
    setInterval(() => {
      if (currentSlide === 5) {
        closingModeIdx = (closingModeIdx + 1) % CLOSING_MODES.length;
        closingRobotSvg.setAttribute("data-mode", CLOSING_MODES[closingModeIdx]);
      }
    }, 3200);
  }
})();
