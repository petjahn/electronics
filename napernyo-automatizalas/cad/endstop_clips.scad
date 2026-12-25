// =============================================================================
// Vizallo Hall vegallas-szenzor tartok es csuszka magnestarto (Node B)
// Bambu Lab X1C / FDM-re optimalizalva: 100% TAMASZMENTES!
// =============================================================================
// Hasznalat:
//   - Nyomtass 2 db `endstop_pole_holder`-t (Nyitva es Zarva vegponthoz).
//   - Ragaszd/ontsd ki bele az A3144 Hall szenzort semleges szilikonnal vagy
//     epoxival (vizallova teszi!).
//   - Rogzitsd az oszlopra UV-allo gyorskotozovel vagy rozsdamentes bilincsel.
//   - A `slider_magnet_clip`-be pattints egy 6x3 mm (vagy 8x3 mm) neodimium
//     magnest, es ragaszd/bilincseld a mozgo nyito-csuszkara.
// =============================================================================

include <params.scad>

// Valaszthato elemek: "assembly", "endstop_pole_holder", "slider_magnet_clip"
render_part = "assembly";

HOLDER_H = 34;

// 1. Oszlopra szerelheto Hall szenzortarto (allo helyzetben 0 tamasz!)
module endstop_pole_holder() {
    holder_w = 24;
    holder_d = 12;

    difference() {
        union() {
            // Alaptest
            translate([0, holder_d/2, 0])
                cube([holder_w, holder_d, HOLDER_H], center = true);

            // Szenzor-orr 45 fokos also letoresekkel -> 0 tamasz allo nyomtataskor!
            hull() {
                translate([0, holder_d + 3, 0])
                    cube([12, 8, 14], center = true);
                translate([0, holder_d - 0.5, -14])
                    cube([12, 1, 2], center = true);
            }
        }

        // Oszlop iv kivagasa a hatoldalon
        if (POLE_SHAPE == "round") {
            translate([0, -(POLE_DIAMETER/2) + 2, 0])
                cylinder(d = POLE_DIAMETER + TOL, h = HOLDER_H + 10, center = true);
        }

        // A3144 Hall szenzor feszek (kionteshez)
        translate([0, holder_d + 4.5, 0])
            cube([HALL_W + 1.2, HALL_T + 1.6, HALL_H + 3.0], center = true);

        // Vezetek-kivezeto csatorna fuggolegesen lefele (csepphurokhoz)
        translate([0, holder_d + 2, -HOLDER_H/4 - 2])
            cube([4.5, 5.0, HOLDER_H/2 + 4], center = true);

        // 2 db gyorskotozo / csobilincs horony
        for (z = [-11, 11]) {
            translate([0, 6.5, z])
                cube([holder_w + 4, 3.0, 6.0], center = true);
        }
    }
}

// 2. Csuszka magnestarto (hatlapjan fekve, magnesfeszekkel felfele -> 0 tamasz!)
module slider_magnet_clip() {
    clip_w = MAGNET_DIA + 8;
    clip_h = MAGNET_DIA + 14;
    clip_d = MAGNET_THICK + 4;

    difference() {
        cube([clip_w, clip_d, clip_h], center = true);

        // Neodimium magnes feszek (+y oldalon)
        translate([0, clip_d/2 - MAGNET_THICK/2 + 0.4, 0])
            rotate([90, 0, 0])
                cylinder(d = MAGNET_DIA + PRESS_TOL, h = MAGNET_THICK + 1.0, center = true);

        // 2 db 3.6 mm furat gyorskotozonek/csavarnak
        for (z = [-(clip_h/2 - 3.5), (clip_h/2 - 3.5)]) {
            translate([0, 0, z])
                rotate([90, 0, 0])
                    cylinder(d = 3.6, h = clip_d + 4, center = true);
        }
    }
}

// --- Render valaszto (MINDEN elem pontosan z = 0-n fekszik, 0 tamasz!) ---
if (render_part == "endstop_pole_holder") {
    // Allo helyzetben, sik talp z = 0-n -> szep iv, 0 tamasz!
    translate([0, 0, HOLDER_H/2])
        endstop_pole_holder();
} else if (render_part == "slider_magnet_clip") {
    // Hatlap z = 0-n, magnesfeszek felfele nez -> 0 tamasz!
    clip_d = MAGNET_THICK + 4;
    translate([0, 0, clip_d/2])
        rotate([90, 0, 0])
            slider_magnet_clip();
} else {
    color("Teal") endstop_pole_holder();
    color("Crimson") translate([0, 24, 0]) slider_magnet_clip();
}
