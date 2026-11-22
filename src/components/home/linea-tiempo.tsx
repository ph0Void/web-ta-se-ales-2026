"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { Insignia, Tarjeta, TituloTarjeta } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const HITOS = [
  { anio: "1875", titulo: "Richard Caton", sub: "Primeras señales eléctricas cerebrales", desc: "El médico inglés Richard Caton registró con galvanómetro corrientes eléctricas en la corteza de conejos y monos, y vio que variaban con la estimulación sensorial.", relevancia: "Demuestra que el cerebro genera actividad eléctrica medible: base de toda la neurofisiología." },
  { anio: "1924", titulo: "Hans Berger", sub: "Primer EEG humano", desc: "El psiquiatra alemán Hans Berger registró por primera vez la actividad eléctrica del cerebro humano con electrodos en el cuero cabelludo (paciente con defecto craneal).", relevancia: "Nace la electroencefalografía; en 1929 publica el ritmo alfa («onda de Berger») y su bloqueo al abrir los ojos: nuestro experimento." },
  { anio: "1935", titulo: "Gibbs, Davis & Lennox", sub: "EEG clínico y epilepsia", desc: "Describieron el patrón de punta-onda a 3 Hz de las ausencias y demostraron la utilidad diagnóstica del EEG en epilepsia.", relevancia: "Convierte el EEG en herramienta clínica y abre la neurofisiología epiléptica." },
  { anio: "1958", titulo: "Herbert Jasper", sub: "Sistema Internacional 10-20", desc: "Jasper propuso el sistema 10-20 para estandarizar la colocación de electrodos usando distancias relativas entre Nasion, Inion y puntos preauriculares.", relevancia: "Permite reproducir y comparar registros entre laboratorios; es el estándar actual (extendido a 10-10 y 10-5)." },
  { anio: "1968", titulo: "Rechtschaffen & Kales", sub: "Estadificación del sueño", desc: "Manual estandarizado para clasificar el sueño en fases (N1–N3 y REM) según EEG, EOG y EMG.", relevancia: "Base de la polisomnografía; luego actualizada por la AASM (2007)." },
  { anio: "1973", titulo: "Jacques Vidal", sub: "Interfaz cerebro-computadora (BCI)", desc: "Vidal acuñó el término «Brain-Computer Interface» y mostró control de un cursor con potenciales evocados visuales.", relevancia: "Inicia la línea de BCI (motoras, P300, SSVEP) que hoy usa EEG en tiempo real." },
  { anio: "2000+", titulo: "EEG moderno", sub: "Inalámbrico, Deep Learning y BIDS", desc: "EEG inalámbrico de bajo costo, electrodos secos, ICA para artefactos, redes profundas (EEGNet) y el estándar de datos abiertos BIDS / OpenNeuro / PhysioNet.", relevancia: "Ciencia reproducible y aplicaciones portátiles: justo el ecosistema que este proyecto reproduce en TypeScript." },
];

/** Línea de tiempo histórica interactiva con ficha ampliada por hito. */
export function LineaTiempo() {
  const [i, setI] = useState(1);
  const reducir = useReducedMotion();
  const h = HITOS[i];
  return (
    <Tarjeta>
      <TituloTarjeta sub="Selecciona un año para ver su ficha y relevancia técnica">Línea de tiempo histórica del EEG</TituloTarjeta>
      <div className="relative mb-5 overflow-x-auto pb-2">
        <div className="relative flex min-w-[640px] items-start justify-between px-4">
          <div className="absolute left-4 right-4 top-[14px] h-0.5 bg-line" />
          {HITOS.map((x, k) => (
            <button key={x.anio} onClick={() => setI(k)} className="relative z-10 flex w-24 flex-col items-center gap-1.5 text-center" aria-pressed={k === i}>
              <span className={cn("grid h-7 w-7 place-items-center rounded-full border-2 text-[10px] font-bold transition-all", k === i ? "scale-125 border-cerrados bg-cerrados text-white" : k < i ? "border-abiertos bg-abiertos/20 text-abiertos" : "border-line bg-card text-muted")}>{k + 1}</span>
              <span className="num text-xs font-bold">{x.anio}</span>
              <span className="text-[10px] leading-tight text-muted">{x.titulo}</span>
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={h.anio} initial={reducir ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reducir ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="rounded-xl border border-line bg-soft/60 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="num text-3xl font-extrabold text-cerrados">{h.anio}</span>
            <div>
              <p className="text-base font-semibold">{h.titulo}</p>
              <p className="text-xs text-muted">{h.sub}</p>
            </div>
            <Insignia color="abiertos" className="ml-auto">Hito {i + 1} / {HITOS.length}</Insignia>
          </div>
          <p className="mt-3 text-sm">{h.desc}</p>
          <p className="mt-2 rounded-lg bg-card p-3 text-sm"><b className="text-brand">Relevancia técnica:</b> {h.relevancia}</p>
        </motion.div>
      </AnimatePresence>
    </Tarjeta>
  );
}
