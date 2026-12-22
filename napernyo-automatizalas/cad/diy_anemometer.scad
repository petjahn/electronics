// =============================================================================
// 100% DIY 3D nyomtathato 3-kanalas Hall anemometer (Node A)
// =============================================================================
// Mechanika:
//   - 2 db 608-2RS rozsdamentes csapagy (8x22x7 mm)
//   - 1 db M8 menetes szar (~70 mm) + 2 db M8 onzaro anya + alatetek
//   - 1 db A3144 Hall szenzor a haz belsejeben (szilikonnal kiontve)
//   - 2 db 6x3 mm neodimium magnes a rotor szoknyajaban (180 fokra)
//   - Labirintus esovedo szoknya: a rotor ranyulik a hazra, igy az eso nem
//     folyik bele a felso 608 csapagyba!
// =============================================================================

include <params.scad>

// Valaszthato elemek: "assembly", "stator_housing", "rotor_hub", "cup_arm"
render_part = "assembly";

STATOR_OD = 34.0;
STATOR_H = 44.0;
ROTOR_SKIRT_OD = STATOR_OD + 10.0;
ROTOR_H = 26.0;

// 1. Allo haz (2 db 608 csapagy + A3144 Hall szenzor + 20 mm csore/falra szereles)
module stator_housing() {
    difference() {
        union() {
            // Fo csapagyhaz
            cylinder(d = STATOR_OD, h = STATOR_H);

            // Also rogzito perem (4 db M4 furattal konzolra/doboz tetejere)
            cylinder(d = STATOR_OD + 24, h = 5.0);
        }

        // Atmeno M8 tengely furat (tiszta hezaggal, hogy a menetes szar ne erjen hozza)
        translate([0, 0, -1])
            cylinder(d = BEARING_608_ID + 3.0, h = STATOR_H + 2);

        // Felso 608 csapagy feszek
        translate([0, 0, STATOR_H - BEARING_608_H - 0.5])
            cylinder(d = BEARING_608_OD + PRESS_TOL, h = BEARING_608_H + 2);

        // Also 608 csapagy feszek
        translate([0, 0, 5.0])
            cylinder(d = BEARING_608_OD + PRESS_TOL, h = BEARING_608_H + 0.5);

        // A3144 Hall szenzor zseb a haz oldalan (magnes magassagaban, z ~ 28-32 mm)
        translate([STATOR_OD/2 - 2.2, 0, STATOR_H - 12])
            cube([HALL_T + 1.5, HALL_W + 1.5, HALL_H + 4.0], center = true);

        // Vezetek-csatorna lefele az also peremig
        translate([STATOR_OD/2 - 2.2, 0, (STATOR_H - 12)/2])
            cube([4.0, 4.5, STATOR_H - 10], center = true);

        // 4 db M4 rogzitofurat az also peremen
        for (a = [45, 135, 225, 315]) {
            rotate([0, 0, a])
                translate([(STATOR_OD + 14)/2, 0, -1])
                    cylinder(d = 4.3, h = 8);
        }
    }
}

// 2. Forgo rotor agy (esovedo szoknyaval + 2 magnes feszke + 3 kanal-kar foglalat)
module rotor_hub() {
    difference() {
        union() {
            // Felso zart sapka + labirintus esovedo szoknya
            cylinder(d = ROTOR_SKIRT_OD, h = ROTOR_H);
            // Kozponti M8 tengely-csomopont
            translate([0, 0, ROTOR_H - 10])
                cylinder(d = 22, h = 10);
        }

        // Belso ureg a stator_housing fole (1.5 mm hezaggal, hogy ne surlodjon!)
        translate([0, 0, -1])
            cylinder(d = STATOR_OD + 3.0, h = ROTOR_H - 7.5);

        // M8 tengely atmeno furat a sapka kozepen
        translate([0, 0, ROTOR_H - 12])
            cylinder(d = BEARING_608_ID + TOL, h = 16);

        // M8 anya sulyesztes a tetejen
        translate([0, 0, ROTOR_H - 4.5])
            cylinder(d = 15.2, h = 6, $fn = 6);

        // ANEM_MAGNETS db neodimium magnes belul a szoknyaban (a Hall szenzorral szemben)
        for (i = [0 : ANEM_MAGNETS - 1]) {
            ang = i * (360 / ANEM_MAGNETS);
            rotate([0, 0, ang])
                translate([STATOR_OD/2 + 1.5 + MAGNET_THICK/2, 0, 6])
                    rotate([0, 90, 0])
                        cylinder(d = MAGNET_DIA + PRESS_TOL, h = MAGNET_THICK + 0.8, center = true);
        }

        // 3 db kar-foglalat (120 fokonkent, 6x6 mm negyzetes becsusztatas + M3 rogzito)
        for (i = [0 : 2]) {
            rotate([0, 0, i * 120]) {
                translate([ROTOR_SKIRT_OD/2 - 4, 0, ROTOR_H - 5])
                    cube([12, 6.0 + TOL, 6.0 + TOL], center = true);
                translate([ROTOR_SKIRT_OD/2 - 5, 0, ROTOR_H - 5])
                    cylinder(d = 3.2, h = 12, center = true);
            }
        }
    }
}

// 3. Egy db szelkanal + kar (3 db-ot nyomtass belole!)
module cup_arm() {
    arm_len = ANEM_ARM_RADIUS - ROTOR_SKIRT_OD/2 + 6;
    cup_r = ANEM_CUP_DIA / 2;

    union() {
        // Kar (6x6 mm becsuszo csonkkal)
        difference() {
            translate([arm_len/2, 0, 0])
                cube([arm_len, 5.8, 5.8], center = true);
            // M3 rogzitofurat a csonkon
            translate([4, 0, 0])
                cylinder(d = 3.3, h = 10, center = true);
        }

        // Felgomb szelkanal (peremes merevitessel)
        translate([arm_len + cup_r - 2, 0, 0]) {
            difference() {
                sphere(r = cup_r);
                sphere(r = cup_r - ANEM_CUP_WALL);
                // Elso fel levagasa (felgomb kialakitasa)
                translate([0, cup_r, 0])
                    cube([ANEM_CUP_DIA + 4, ANEM_CUP_DIA, ANEM_CUP_DIA + 4], center = true);
            }
            // Perem-merevito gyuru
            rotate([90, 0, 0])
                rotate_extrude()
                    translate([cup_r - ANEM_CUP_WALL/2, 0, 0])
                        circle(r = ANEM_CUP_WALL * 0.8);
        }
    }
}

// --- Render valaszto ---
if (render_part == "stator_housing") {
    stator_housing();
} else if (render_part == "rotor_hub") {
    // Fejjel lefele nyomtathato tamasz nelkul!
    rotate([180, 0, 0]) rotor_hub();
} else if (render_part == "cup_arm") {
    // Fekve nyomtathato (felgomb szajjal lefele/oldalra)
    rotate([90, 0, 0]) cup_arm();
} else {
    // Osszeallitasi nezet
    color("SlateGray") stator_housing();
    color("WhiteSmoke") translate([0, 0, STATOR_H - 18]) rotor_hub();
    for (i = [0 : 2]) {
        color("OrangeRed")
            translate([0, 0, STATOR_H - 18 + ROTOR_H - 5])
                rotate([0, 0, i * 120])
                    translate([ROTOR_SKIRT_OD/2 - 8, 0, 0])
                        cup_arm();
    }
}
