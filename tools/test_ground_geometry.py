import unittest
import numpy as np
from ground_geometry import classify, intersects, build_bins
from ground_reference import residuals


class TestGeometry(unittest.TestCase):
    def test_hollow_corner_and_thin_wall(self):
        triangle = np.array([[[0, 0, 0], [0, 1, 0], [0, 0, 1]]], float)
        node = (
            np.array([2, 0, 0]),
            np.diag([1, 0.5, 1]),
            np.array([[0, 0, 0], [0, 1, 1]]),
            triangle,
        )
        path = np.array([[1.9, 0.5, 0.2], [2.4, 0.5, 0.2]])
        self.assertTrue(intersects(path, [node]))
        self.assertTrue(intersects(path[::-1], [node]))
        self.assertFalse(intersects(path + [0, 1, 0.6], [node]))

    def test_disjoint_segments(self):
        box = (np.zeros(3), np.eye(3), np.array([[-1, -0.1, -1], [1, 0.1, 1]]), None)
        path = np.array([[-3, -1, 0], [3, -1, 0]], float)
        self.assertFalse(intersects(path, [box]))
        self.assertTrue(intersects(path + [0, 1, 0], [box]))

    def test_tiles_crossing_origin(self):
        tiles = build_bins(np.zeros((1, 3)), np.array([[33, 1, 1]]))
        self.assertEqual(tiles[-2, -1], [0])
        self.assertEqual(tiles[1, 0], [0])

    def test_uncertainty(self):
        path = np.zeros((2, 3))
        for distance, edge in ((0.4, "0.5"), (0.6, "1"), (2, "stable")):
            result = classify(lambda p: "rock" if p[0, 0] > distance else "clear", path)
            self.assertEqual(result, ("clear", edge))
        self.assertEqual(classify(lambda p: "unknown", path), ("unknown", "unknown"))

    def test_reference_with_reversed_vertical_axis_and_gap(self):
        samples = np.array(
            [[t, 0.6, 0.75, -100, 200, 100, -200] for t in [0, 50, 100, 200, 400]],
            float,
        )
        track = np.array([[1000, 20, -100], [1100, 20, -100], [1400, 23, -96]], float)
        np.testing.assert_allclose(residuals(samples, track, 1000), [0, 0, 0, 5])


if __name__ == "__main__":
    unittest.main()
