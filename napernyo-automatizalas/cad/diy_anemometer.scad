// =============================================================================
// 100% DIY 3D nyomtathato 3-kanalas Hall anemometer (Node A)
// Bambu Lab X1C / FDM-re optimalizalva: MINDEN ELEM TAMASZ NELKUL NYOMTATHATO!
// =============================================================================
// Mechanika:
//   - 2 db 608-2RS rozsdamentes csapagy (8x22x7 mm), alulrol es felulrol benyomva
//   - 1 db M8 menetes szar (~75 mm) + 2 db M8 onzaro anya + M8 alatetek
//   - 1 db A3144 Hall szenzor a haz oldalan (semleges szilikonnal/epoxival kiontve)
//   - 2 db 6x3 mm neodimium magnes a rotor szoknyajaban (180 fokra)
//   - Labirintus esovedo szoknya: az eso nem jut a felso 608 csapagyba!
//
// Bambu Studio nyomtatasi javaslat (X1C):
//   - Anyag: vilagos ASA (legjobb UV- es hoallosag) vagy PETG
//   - Retegmagassag: 0.16 mm | Falak: 3-4 | Kitoltes: 20-25% gyroid
//   - Tamasz: KI (0 tamasz kell!) | Brim: 5 mm outer brim a cup_arm es rotor_hub ala
//   - Tipp: nyomtasd ki eloszor a `bearing_test` 5 perces probagyurut a 608 csapagyhoz!
// =============================================================================

include <params.scad>

// Valaszthato elemek:
//   "assembly"       - Osszeallitasi nezet (ellenorzeshez)
//   "stator_housing" - Allo csapagyhaz (1 db)
//   "rotor_hub"      - Forgo rotor agy fejjel lefele (1 db)
//   "cup_arm"        - Szelkanal + kar sikban fektetve (3 db-ot nyomtass!)
//   "bearing_test"   - 5 perces 608 csapagy illesztesi probagyuru (1 db)
render_part = "assembly";

STATOR_OD = 34.0;
STATOR_H = 46.0;
ROTOR_SKIRT_OD = STATOR_OD + 14.0;  // 48 mm -> vastag, eros szoknyafal a magnesek mogott
ROTOR_H = 30.0;
ROTOR_CAP_T = 10.5;                 // Tomor teto vastagsag a 3 kar-foglalatnak
ARM_SIZE = 5.8;                     // Kar keresztmetszete (mm)

// 1. Allo haz (alulrol es felulrol szerelheto 2x 608 csapagy, 45 fokos belso atmenettel)
module stator_housing() {
    bore_mid = BEARING_608_ID + 3.0;         // 11 mm (M8 szabadon atfer)
    b_od = BEARING_608_OD + PRESS_TOL;       // 22.12 mm
    chamfer_h = (b_od - bore_mid) / 2.0;     // ~5.56 mm -> pontosan 45 fokos belso kup!

    difference() {
        union() {
            // Fo csapagyhaz
            cylinder(d = STATOR_OD, h = STATOR_H);

            // Also rogzito perem (4 db M4 furattal konzolra/doboz tetejere)
            cylinder(d = STATOR_OD + 24, h = 5.0);
            // 45 fokos merevito atmenet a perem es a henger kozott
            translate([0, 0, 5.0])
                cylinder(d1 = STATOR_OD + 6, d2 = STATOR_OD, h = 3.0);
        }

        // Atmeno M8 tengely furat
        translate([0, 0, -1])
            cylinder(d = bore_mid, h = STATOR_H + 2);

        // ALSO 608 csapagy feszek (alulrol nyitott -> benyomhato es 0 tamasz!)
        translate([0, 0, -0.1])
            cylinder(d = b_od, h = BEARING_608_H + 0.5);
        // 45 fokos belso kup az also csapagy felett (tamaszmentes atmenet 22 mm -> 11 mm)
        translate([0, 0, BEARING_608_H + 0.39])
            cylinder(d1 = b_od, d2 = bore_mid, h = chamfer_h);

        // FELSO 608 csapagy feszek (felulrol nyitott)
        translate([0, 0, STATOR_H - BEARING_608_H - 0.4])
            cylinder(d = b_od, h = BEARING_608_H + 1.0);

        // A3144 Hall szenzor zseb a haz oldalan (magnes magassagaban, z ~ 31 mm)
        translate([STATOR_OD/2 - 1.8, 0, STATOR_H - 14])
            cube([HALL_T + 1.6, HALL_W + 1.6, HALL_H + 4.0], center = true);

        // Vezetek-csatorna fuggolegesen lefele az also peremig (tamaszmentes)
        translate([STATOR_OD/2 - 1.8, 0, (STATOR_H - 14)/2])
            cube([4.0, 4.4, STATOR_H - 14], center = true);

        // 4 db M4 rogzitofurat az also peremen
        for (a = [45, 135, 225, 315]) {
            rotate([0, 0, a])
                translate([(STATOR_OD + 14)/2, 0, -1])
                    cylinder(d = 4.3, h = 8);
        }
    }
}

// 2. Forgo rotor agy (esovedo szoknyaval, alulrol csusztathato magneszsebekkel)
module rotor_hub() {
    inner_cav_d = STATOR_OD + 3.0;          // 37 mm (1.5 mm korben szabad hezag)
    inner_cav_h = ROTOR_H - ROTOR_CAP_T;    // 19.5 mm
    nut_depth = 5.0;

    difference() {
        union() {
            // Fo esovedo szoknya + tomor teto
            cylinder(d = ROTOR_SKIRT_OD, h = ROTOR_H);
            // Pici 1.5 mm belso tavtarto gyuru a felso 608 csapagy belso gyurujehez
            translate([0, 0, inner_cav_h - 1.5])
                cylinder(d = 14.0, h = 2.0);
        }

        // Belso ureg a stator_housing fole (1.5 mm hezaggal)
        translate([0, 0, -0.5])
            cylinder(d = inner_cav_d, h = inner_cav_h + 0.5);

        // M8 tengely atmeno furat (0.2 mm aldozati hidreteggel az anyafeszek tetejen!)
        translate([0, 0, inner_cav_h - 2.5])
            cylinder(d = BEARING_608_ID + TOL, h = ROTOR_CAP_T - nut_depth + 2.3);

        // M8 hatlapu anyafeszek a tetejen (fejjel lefele nyomtatva ez er az asztalhoz!)
        translate([0, 0, ROTOR_H - nut_depth])
            cylinder(d = 15.2, h = nut_depth + 1.0, $fn = 6);

        // ANEM_MAGNETS db fuggolegesen becsusztathato magneszseb (2+ mm kulso fal marad!)
        // A magnes alulrol csuszik be a belso falba, majd 1 csepp epoxival lezarhato.
        mag_slot_r = inner_cav_d/2 + MAGNET_THICK/2 + 0.3; // 18.5 + 1.5 + 0.3 = 20.3 mm (< 24 mm kulso sugar!)
        for (i = [0 : ANEM_MAGNETS - 1]) {
            ang = i * (360 / ANEM_MAGNETS);
            rotate([0, 0, ang])
                translate([mag_slot_r, 0, (MAGNET_DIA + 4.0)/2 - 0.5])
                    cube([MAGNET_THICK + 0.6, MAGNET_DIA + PRESS_TOL, MAGNET_DIA + 5.0], center = true);
        }

        // 3 db kar-foglalat (120 fokonkent, teljesen a tomor tetoreszben!)
        for (i = [0 : 2]) {
            rotate([0, 0, i * 120]) {
                // 6x6 mm negyzetes becsusztatas
                translate([ROTOR_SKIRT_OD/2 - 5, 0, ROTOR_H - ROTOR_CAP_T/2])
                    cube([14, ARM_SIZE + TOL + 0.15, ARM_SIZE + TOL + 0.15], center = true);
                // M3 atmeno rogzitofurat a tetejerol (kisebb 2.9 mm-es menetvago/atmeno furat)
                translate([ROTOR_SKIRT_OD/2 - 6.5, 0, ROTOR_H - ROTOR_CAP_T - 0.5])
                    cylinder(d = 3.2, h = ROTOR_CAP_T + 2);
            }
        }
    }
}

// 3. Egy db szelkanal + kar (SIKBAN FEKTETVE, 100% TAMASZMENTES!)
//    A nyitott perem es a kar egyik oldala egy sikban (y = 0) van!
//    `rotate([90, 0, 0])` utan a teljes kar es a teljes kanal-perem z = 0-n fekszik!
module cup_arm() {
    arm_len = ANEM_ARM_RADIUS - ROTOR_SKIRT_OD/2 + 7;
    cup_r = ANEM_CUP_DIA / 2;
    cup_wall = max(ANEM_CUP_WALL, 2.0); // min. 2.0 mm -> tiszta 5 fal 0.4 mm fuvokaval

    union() {
        // Kar: y = [-ARM_SIZE, 0] -> pontosan egy sikban a kanal nyitott peremevel!
        difference() {
            translate([arm_len/2, -ARM_SIZE/2, 0])
                cube([arm_len, ARM_SIZE, ARM_SIZE], center = true);
            // M3 rogzitofurat a csonkon
            translate([5.0, -ARM_SIZE/2, 0])
                cylinder(d = 3.3, h = ARM_SIZE + 4, center = true);
        }

        // Erovelo ek (gusset) a kar es a kanal talalkozasanal, hogy viharban se torjon el!
        hull() {
            translate([arm_len - 8, -ARM_SIZE/2, 0])
                cube([2, ARM_SIZE, ARM_SIZE], center = true);
            translate([arm_len + 3, -ARM_SIZE/2 - 1.5, 0])
                cube([4, ARM_SIZE + 3, ARM_SIZE + 4], center = true);
        }

        // Felgomb szelkanal (nyitott perem y = 0 sikban, domborulat -y iranyban)
        translate([arm_len + cup_r - 1.5, 0, 0]) {
            difference() {
                union() {
                    // Kulso felgomb
                    sphere(r = cup_r);
                    // Perem-merevito gyuru (szelesebb felfekves a targyasztalon!)
                    translate([0, -1.0, 0])
                        rotate([90, 0, 0])
                            cylinder(d = ANEM_CUP_DIA + 1.2, h = 2.0, center = true);
                }

                // Belso ureg: felgomb + enyhe 40 fokos belsokup csucs (tamasz nelkul szep belul is!)
                intersection() {
                    sphere(r = cup_r - cup_wall);
                    // A belso csucs ne legyen 0 fokos lapos mennyezet
                    rotate([90, 0, 0])
                        cylinder(r1 = cup_r - cup_wall, r2 = 0, h = (cup_r - cup_wall) * 1.15);
                }

                // Elso fel levagasa (y >= 0 mindent levag -> tokeletes sik felfekves!)
                translate([0, cup_r + 2, 0])
                    cube([ANEM_CUP_DIA + 10, ANEM_CUP_DIA + 4, ANEM_CUP_DIA + 10], center = true);
            }
        }
    }
}

// 4. 5 perces 608 csapagy illesztesi probagyuru (nyomtasd ki eloszor X1C-n!)
module bearing_test() {
    difference() {
        cylinder(d = BEARING_608_OD + 8, h = BEARING_608_H);
        translate([0, 0, -0.5])
            cylinder(d = BEARING_608_OD + PRESS_TOL, h = BEARING_608_H + 1);
    }
}

// --- Render valaszto (MINDEN alkatresz pontosan z = 0-n fekszik nyomtataskor!) ---
if (render_part == "stator_housing") {
    stator_housing();
} else if (render_part == "rotor_hub") {
    // Fejjel lefele, z = 0-ra igazitva -> 100% tamaszmentes!
    translate([0, 0, ROTOR_H])
        rotate([180, 0, 0])
            rotor_hub();
} else if (render_part == "cup_arm") {
    // Nyitott peremmel es karral egy sikban z = 0-n, domborulat felfele -> 100% tamaszmentes!
    rotate([-90, 0, 0])
        cup_arm();
} else if (render_part == "bearing_test") {
    bearing_test();
} else {
    // Osszeallitasi nezet
    color("SlateGray") stator_housing();
    color("WhiteSmoke") translate([0, 0, STATOR_H - ROTOR_H + ROTOR_CAP_T + 1.5]) rotor_hub();
    for (i = [0 : 2]) {
        color("OrangeRed")
            translate([0, 0, STATOR_H + 1.5 + ROTOR_CAP_T/2])
                rotate([0, 0, i * 120])
                    translate([ROTOR_SKIRT_OD/2 - 11, ARM_SIZE/2, 0])
                        cup_arm();
    }
}
