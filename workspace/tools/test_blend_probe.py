#!/usr/bin/env python3
"""Synthetic tests of the blend-coefficient fit (tools/integration/blendFit.py); no emulator. Run: python3 -m unittest tools.test_blend_probe"""

from __future__ import annotations

from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parent / "integration"))
import blendFit as bf  # noqa: E402

BASE = [bf.join(r, g, b) for r, g, b in [(0, 0, 0), (31, 31, 31), (5, 20, 9), (12, 3, 28), (17, 17, 2), (1, 30, 30), (22, 8, 15), (9, 9, 9),
                                        (30, 2, 4), (14, 25, 6), (3, 11, 19), (27, 27, 13), (8, 16, 24), (19, 5, 31), (25, 12, 1), (6, 29, 17)]]
PURPLE = bf.join(26, 0, 26)  # Poison Gas's blend_color_cycle target


class BlendFitTests(unittest.TestCase):
    def test_channel_formula_floors_negative_products(self):
        self.assertEqual(bf.blend_channel(10, 0, 3), 10 + ((-10 * 3) >> 4))
        self.assertEqual(bf.blend_channel(10, 0, 3), 8)
        self.assertEqual(bf.blend_channel(7, 7, 16), 7)

    def test_every_coefficient_recovered_with_the_shared_target(self):
        coeffs = [0, 2, 4, 6, 8, 10, 12, 12, 10, 8, 6, 4, 2, 0]
        fit = bf.fit_series([(BASE, bf.blend_palette(BASE, PURPLE, k)) for k in coeffs])
        self.assertEqual(fit["target"], [26, 0, 26])
        self.assertEqual(fit["targetColor"], PURPLE)
        self.assertEqual([f["coeff"] for f in fit["frames"]], coeffs)
        self.assertTrue(all(f["alt"] == [] for f in fit["frames"]))

    def test_all_sixteen_coefficients(self):
        fit = bf.fit_series([(BASE, bf.blend_palette(BASE, PURPLE, k)) for k in range(17)])
        self.assertEqual([f["coeff"] for f in fit["frames"]], list(range(17)))

    def test_single_frame_fit_lists_the_candidate_that_generated_it(self):
        cand = bf.candidates(BASE, bf.blend_palette(BASE, PURPLE, 6))
        self.assertIn(6, cand)
        self.assertTrue(all(t in cand[6][i] for i, t in enumerate(bf.split(PURPLE))))

    def test_non_uniform_frame_is_flagged_not_fitted(self):
        broken = bf.blend_palette(BASE, PURPLE, 8)
        broken[3] = bf.join(0, 31, 0)
        frames = [(BASE, bf.blend_palette(BASE, PURPLE, k)) for k in (4, 8, 12)] + [(BASE, broken)]
        fit = bf.fit_series(frames)
        self.assertEqual([f["coeff"] for f in fit["frames"]], [4, 8, 12, None])
        self.assertEqual(fit["targetColor"], PURPLE)

    def test_unchanged_frame_is_coefficient_zero(self):
        fit = bf.fit_series([(BASE, BASE), (BASE, bf.blend_palette(BASE, PURPLE, 10))])
        self.assertEqual([f["coeff"] for f in fit["frames"]], [0, 10])

    def test_flat_base_leaves_the_coefficient_ambiguous_but_lists_it(self):
        flat = [bf.join(16, 16, 16)] * 16
        fit = bf.fit_series([(flat, bf.blend_palette(flat, PURPLE, 8))])
        frame = fit["frames"][0]
        self.assertIn(8, [frame["coeff"], *frame["alt"]])


if __name__ == "__main__":
    unittest.main()
