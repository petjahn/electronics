// =============================================================================
// Belso szerelolap IP65 kotodobozhoz (Node B elektronika)
// =============================================================================
// Egyetlen kiveheto lapra rogzitheto:
//   - ESP32 DevKit V1 (30/38 labu)
//   - BTS7960 (IBT-2) 43A H-hid
//   - INA226 arammeromodul
//   - 24V -> 5V Buck (LM2596/MP1584)
//   - WAGO / csavaros sorkapocs + gyorskotozo kabelrogzito fulek
// =============================================================================

include <params.scad>

PLATE_THICK = 3.0;
STANDOFF_H = 5.0;

module standoff(x, y, od = 6.5, id = 2.8, h = STANDOFF_H) {
    translate([x, y, PLATE_THICK])
        difference() {
            cylinder(d = od, h = h);
            translate([0, 0, -0.5]) cylinder(d = id, h = h + 1);
        }
}

module rect_standoffs(cx, cy, dx, dy, od = 6.5, id = 2.8) {
    for (sx = [-dx/2, dx/2])
        for (sy = [-dy/2, dy/2])
            standoff(cx + sx, cy + sy, od, id);
}

module electronics_tray() {
    difference() {
        union() {
            // Alaplap lekerikitett sarkokkal
            hull() {
                for (sx = [-BOX_INNER_W/2 + 5, BOX_INNER_W/2 - 5])
                    for (sy = [-BOX_INNER_H/2 + 5, BOX_INNER_H/2 - 5])
                        translate([sx, sy, 0]) cylinder(r = 5, h = PLATE_THICK);
            }

            // 1. BTS7960 (IBT-2) modul helye (bal oldal, kb. 50x50 mm, furatok ~42x42 mm)
            rect_standoffs(-38, 16, 42, 42, 7.0, 3.0);

            // 2. ESP32 DevKit V1 helye (jobb oldal, kb. 52x28 mm, furatok ~47x23 mm)
            rect_standoffs(34, 22, 47, 23, 6.0, 2.6);

            // 3. 24V->5V Buck (LM2596 tipikus 30x16 mm atlos vagy 37x16 mm)
            rect_standoffs(-38, -30, 30, 16, 6.0, 2.8);

            // 4. INA226 modul (kb. 20x15 mm)
            rect_standoffs(22, -26, 16, 12, 5.5, 2.6);
        }

        // Doboz rogzitofuratok (4 sarok)
        for (sx = [-BOX_MOUNT_X/2, BOX_MOUNT_X/2])
            for (sy = [-BOX_MOUNT_Y/2, BOX_MOUNT_Y/2])
                translate([sx, sy, -1]) cylinder(d = 4.4, h = PLATE_THICK + 2);

        // Gyorskotozo kabelrogzito nyilasok (sorkapocs es kabelek rendezesehez)
        for (x = [-10, 0, 10]) {
            translate([x, -42, -1]) cube([4, 10, PLATE_THICK + 2], center = false);
            translate([x, 38, -1])  cube([4, 10, PLATE_THICK + 2], center = false);
        }
    }
}

color("Silver") electronics_tray();
