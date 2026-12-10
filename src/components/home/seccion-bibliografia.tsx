"use client";

import Link from "next/link";
import { Boton } from "@/components/ui/button";
import { EncabezadoSeccion, Tarjeta } from "@/components/ui/card";

/**
 * Sección 08 · Referencias científicas del proyecto.
 * Extraída de la antigua Sección 06 (ecosistema) para cerrar la exposición.
 */
const BIBLIOGRAFIA = [
  "Berger, H. (1929). Über das Elektrenkephalogramm des Menschen. Archiv für Psychiatrie und Nervenkrankheiten, 87(1), 527–570.",
  "Caton, R. (1875). The electric currents of the brain. British Medical Journal, 2, 278.",
  "Jasper, H. H. (1958). Report of the committee on methods of clinical examination in electroencephalography. Electroencephalography and Clinical Neurophysiology, 10(2), 370–375.",
  "Gibbs, F. A., Davis, H. & Lennox, W. G. (1935). The electro-encephalogram in epilepsy and in conditions of impaired consciousness. Archives of Neurology and Psychiatry, 34(6), 1133–1148.",
  "Rechtschaffen, A. & Kales, A. (Eds.). (1968). A Manual of Standardized Terminology, Techniques and Scoring System for Sleep Stages of Human Subjects. UCLA Brain Information Service.",
  "Vidal, J. J. (1973). Toward direct brain-computer communication. Annual Review of Biophysics and Bioengineering, 2, 157–180.",
  "Goldberger, A. L. et al. (2000). PhysioBank, PhysioToolkit, and PhysioNet. Circulation, 101(23), e215–e220.",
  "Schalk, G., McFarland, D. J., Hinterberger, T., Birbaumer, N. & Wolpaw, J. R. (2004). BCI2000: a general-purpose brain-computer interface (BCI) system. IEEE Transactions on Biomedical Engineering, 51(6), 1034–1043.",
  "Welch, P. D. (1967). The use of fast Fourier transform for the estimation of power spectra. IEEE Transactions on Audio and Electroacoustics, 15(2), 70–73.",
  "Hyvärinen, A. & Oja, E. (2000). Independent component analysis: algorithms and applications. Neural Networks, 13(4–5), 411–430.",
  "Butterworth, S. (1930). On the theory of filter amplifiers. Wireless Engineer, 7, 536–541.",
  "Shannon, C. E. (1949). Communication in the presence of noise. Proceedings of the IRE, 37(1), 10–21.",
  "Iber, C. et al. (2007). The AASM Manual for the Scoring of Sleep and Associated Events. American Academy of Sleep Medicine.",
  "Gorgolewski, K. J. et al. (2016). The Brain Imaging Data Structure, a format for organization and annotation of neuroimaging data. Scientific Data, 3, 160025.",
  "Lugaresi, C. et al. (2019). MediaPipe: A Framework for Building Perception Pipelines. arXiv:1906.08172.",
  "IEC 60601-1 (2020). Medical electrical equipment — Part 1: General requirements for basic safety and essential performance. International Electrotechnical Commission.",
];

export function SeccionBibliografia() {
  return (
    <section className="space-y-5">
      <EncabezadoSeccion
        numero="08"
        titulo="Bibliografía"
        descripcion="Referencias científicas citadas a lo largo de la exposición (Secciones 01–07) y fuentes del proyecto."
      />

      <Tarjeta className="p-4 sm:p-5">
        <ol className="space-y-1.5 text-xs leading-relaxed text-fg/90">
          {BIBLIOGRAFIA.map((r, idx) => (
            <li key={r} className="flex gap-2">
              <span className="num shrink-0 font-bold text-brand">
                {idx + 1}.
              </span>
              <span>{r}</span>
            </li>
          ))}
        </ol>
      </Tarjeta>

      <div className="flex justify-center py-2">
        <Link href="/demo">
          <Boton variante="primario" tamano="lg">
            ▶ Ir a la Demo en Vivo
          </Boton>
        </Link>
      </div>
    </section>
  );
}
