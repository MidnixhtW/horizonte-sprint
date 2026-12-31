extends RefCounted
# Simulated assisted controller play at 60 Hz, including a mistaken return time.
# Every reply is a picked card (A, B or X); the demo never types or builds a line.
const TRACE=[
	[150, "y"],
	[300, "a"],
	[355, "left"],
	[397, "stop"],
	[515, "x"],
	[650, "y"],
	[800, "a"],
	[1000, "x"],
	[1200, "b"],
	[1400, "a"],
	[1500, "y"],
	[1600, "a"],
	[1650, "right"],
	[1692, "stop"],
	[1840, "x"],
	[1950, "y"],
	[2150, "a"],
	[2350, "a"],
	[2400, "y"],
	[2600, "a"],
	[2750, "x"],
]
