/*
 * Glossary of precision engineering terms (#/glossary), each linked to the calculators that use it.
 * Texts are English source strings, translated through PEC.t like everything else.
 */
(function (root) {
  'use strict';
  root.PEC.GLOSSARY = [
    { term: 'Stiffness', calcs: ['equivalent-stiffness', 'leaf-spring', 'beam-bending'],
      text: 'Force needed per unit of displacement (N/µm), or moment per unit of rotation. High stiffness keeps a position stable under load and raises the eigenfrequencies of a construction.' },
    { term: 'Compliance', calcs: ['equivalent-stiffness'],
      text: 'The inverse of stiffness. Compliances of parts in series add up, so the weakest link dominates: a stiff frame is only as stiff as its softest joint.' },
    { term: 'Flexure', calcs: ['leaf-spring', 'flexure-hinge', 'cross-spring-pivot'],
      text: 'A guide that moves by elastic bending instead of sliding or rolling. Without friction, play or wear, its motion is smooth and repeatable down to nanometres, but the stroke is limited by the allowable stress.' },
    { term: 'Degree of freedom', calcs: ['kinematic-coupling', 'rod-spring'],
      text: 'One independent way in which a body can move. A rigid body has six: three translations and three rotations. A good design constrains exactly those that must not move.' },
    { term: 'Exact constraint', calcs: ['kinematic-coupling', 'rod-spring'],
      text: 'Kinematic design: every unwanted degree of freedom is fixed exactly once. Nothing is over-constrained, so tolerances and thermal expansion do not cause internal stress or distortion.' },
    { term: 'Parasitic motion', calcs: ['leaf-spring', 'cross-spring-pivot', 'folded-leaf-spring'],
      text: 'Unwanted motion that comes with the intended one, such as the axial shortening of a deflected leaf spring or the shift of the pivot point of a cross spring pivot.' },
    { term: 'Hertz contact', calcs: ['hertz-contact', 'kinematic-coupling', 'impact-force'],
      text: 'Contact between two curved elastic bodies: a tiny contact area with a very high pressure, and a stiffness that increases with the load. Preload therefore makes ball contacts stiffer.' },
    { term: 'Eigenfrequency', calcs: ['equivalent-stiffness', 'mass-moment-of-inertia'],
      text: 'The frequency at which a mass on a spring vibrates once disturbed: f = (1/2π)·√(k/m). Keep it well above disturbance and control bandwidth frequencies.' },
    { term: 'Preload', calcs: ['bolt-preload', 'kinematic-coupling', 'press-fit'],
      text: 'A force applied during assembly so that a joint stays closed and stiff under the service load. A bolted joint that never opens hardly feels the alternating load.' },
    { term: 'Euler buckling', calcs: ['buckling', 'rod-spring', 'cross-spring-pivot'],
      text: 'Sudden sideways collapse of a slender strut under compression. The critical load depends on stiffness EI and length, not on the strength of the material.' },
    { term: 'Area moment of inertia', calcs: ['cross-section', 'beam-bending', 'buckling'],
      text: 'How the area of a cross-section is spread around the bending axis. For a rectangle I = b·h³/12, so doubling the height makes a beam eight times stiffer.' },
    { term: 'Mass moment of inertia', calcs: ['mass-moment-of-inertia', 'motion-profile'],
      text: 'Resistance of a body to angular acceleration, J = ∫r²·dm. Mass far from the axis counts most, which is why hollow rotors accelerate faster.' },
    { term: 'Fatigue limit', calcs: ['leaf-spring', 'flexure-hinge', 'bolt-preload'],
      text: 'The stress amplitude a material survives for practically unlimited load cycles. Moving flexures are designed against the fatigue limit, not the yield strength.' },
    { term: 'Utilisation', calcs: ['press-fit', 'bolt-preload', 'hertz-contact'],
      text: 'The actual stress divided by the allowable stress. Below 100 % the part is within its limit; the bar under a result shows how much margin is left.' },
    { term: 'Athermal design', calcs: ['thermal-bolt-compensation', 'thermal-expansion'],
      text: 'A design in which thermal expansions cancel out, so critical dimensions or preloads stay the same when the temperature changes, for example by choosing a spacer material.' },
    { term: 'Interference', calcs: ['press-fit'],
      text: 'How much larger the shaft is than the hub bore in a press fit. Part of it is lost because the surface roughness peaks smooth out during pressing.' },
    { term: 'Jerk', calcs: ['motion-profile', 'impact-force'],
      text: 'The rate of change of acceleration. Limiting it gives smoother moves that excite fewer vibrations, so the machine settles faster at the target.' },
    { term: 'Specific stiffness', calcs: ['equivalent-stiffness', 'beam-bending'],
      text: 'Young\'s modulus divided by density, E/ρ. It sets the eigenfrequency of a structure for a given shape: steel, aluminium and titanium are surprisingly similar, ceramics are much higher.' }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
