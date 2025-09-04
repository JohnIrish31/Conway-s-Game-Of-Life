"use client";

import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Typography,
  Slider,
  useTheme,
  useMediaQuery,
  Stack,
  Paper,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import StopIcon from "@mui/icons-material/Stop";
import KeyboardTabIcon from "@mui/icons-material/KeyboardTab";
import ShuffleIcon from "@mui/icons-material/Shuffle";
import ClearIcon from "@mui/icons-material/Clear";
import mainBg from "../app/image/mainBG.jpg";

// TYPE DEFINITIONS
type Cell = 0 | 1;
type GridType = Cell[][];

// CONFIGURATION ( SO IT CAN MANAGE SEAMLESSLY )
const DEFAULT_ROWS = 15;
const DEFAULT_COLS = 40;
const MOBILE_ROWS = 15;
const MOBILE_COLS = 13;
const INITIAL_ALIVE = 0.3;
const DEFAULT_TICK_MS = 500;

// FRIST HELPER FUNCTION ( IT CREATES A "EMPTY WORLD" STARTING OR RESETTING THE WORLD )
function createEmptyGrid(rows: number, cols: number): GridType {
  const grid: GridType = [];
  for (let r = 0; r < rows; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < cols; c++) row.push(0);
    grid.push(row);
  }
  return grid;
}

// SECOND HELPER FUNCTION ( IT WILL CREATE A STARING POPULATION DEPENDS ON THE INITIAL_ALIVE CONFIG, USE TO RANDOMIZE BUTTON ALSO OF THE ALIVE CELLS )
function createRandomGrid(rows: number, cols: number, density = 0.3): GridType {
  const grid: GridType = [];
  for (let r = 0; r < rows; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < cols; c++) row.push(Math.random() < density ? 1 : 0);
    grid.push(row);
  }
  return grid;
}

// THIRD HELPER FUNCTION COUNTS THE NEIGHBORS VALUE ( IT WILL CHECK IF THE NEIGHBOR'S VALUE IS VALID )
function countNeighbors(grid: GridType, r: number, c: number): number {
  let count = 0;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < grid.length && nc >= 0 && nc < grid[0].length) {
        count += grid[nr][nc];
      }
    }
  }
  return count;
}

// FOURTH HELPER FUNCTION IT IS THE HEART OF THE GAME THE RULES WILL BE EXECUTED BY THIS FUNCTION
function nextGeneration(current: GridType): GridType {
  const rows = current.length;
  const cols = current[0].length;
  const next: GridType = createEmptyGrid(rows, cols);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const alive = current[r][c] === 1;
      const neighbors = countNeighbors(current, r, c);

      if (alive && (neighbors < 2 || neighbors > 3)) next[r][c] = 0;
      else if (alive && (neighbors === 2 || neighbors === 3)) next[r][c] = 1;
      else if (!alive && neighbors === 3) next[r][c] = 1;
      else next[r][c] = current[r][c];
    }
  }

  return next;
}

// MAIN COMPONENT PAGW
export default function Page() {
  const MAX_EXPAND = 5;
  const MIN_EXPAND = 0;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  // STATES
  const [ROWS, setROWS] = useState(DEFAULT_ROWS);
  const [COLS, setCOLS] = useState(DEFAULT_COLS);
  const [grid, setGrid] = useState<GridType>(() =>
    createEmptyGrid(DEFAULT_ROWS, DEFAULT_COLS)
  );
  const [running, setRunning] = useState(false);
  const [tickMs, setTickMs] = useState(DEFAULT_TICK_MS);
  const [expandFactor, setExpandFactor] = useState(0);
  // --------------- //

  // RESPONSIVE GRID SIZE
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 600) {
        setROWS(MOBILE_ROWS);
        setCOLS(MOBILE_COLS);
      } else {
        setROWS(DEFAULT_ROWS);
        setCOLS(DEFAULT_COLS);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // IF THERE ARE CHANGES ON THE ROWS AND COLS INIT THE GRID
  useEffect(() => {
    setGrid(createRandomGrid(ROWS, COLS, INITIAL_ALIVE));
    setRunning(true);
  }, [ROWS, COLS]);

  // RUN THW GAME SIMULATION
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setGrid((g) => nextGeneration(g)), tickMs);
    return () => clearInterval(id);
  }, [running, tickMs]);

  // HANDLER FUNCTIONS
  const handleToggleRunning = () => setRunning((v) => !v);
  const handleRandomize = () =>
    setGrid(createRandomGrid(ROWS, COLS, INITIAL_ALIVE));
  const handleClear = () => setGrid(createEmptyGrid(ROWS, COLS));
  const handleStep = () => setGrid((g) => nextGeneration(g));
  const handleCellClick = (r: number, c: number) => {
    setGrid((g) => {
      const copy = g.map((row) => row.slice()) as GridType;
      copy[r][c] = copy[r][c] === 1 ? 0 : 1;
      return copy;
    });
  };

  // CHANGE THE GRID SIZE ( ROWS AND COLS ) BY MOUSE WHEEL
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();

    const delta = e.deltaY < 0 ? 1 : -1;
    const isMobile = window.innerWidth < 600;
    const baseRows = isMobile ? MOBILE_ROWS : DEFAULT_ROWS;
    const baseCols = isMobile ? MOBILE_COLS : DEFAULT_COLS;

    setExpandFactor((prev) => {
      const newFactor = Math.max(
        MIN_EXPAND,
        Math.min(MAX_EXPAND, prev + delta)
      );
      return newFactor;
    });

    setROWS((r) => {
      const newR = r + delta;
      return Math.max(baseRows, Math.min(baseRows + MAX_EXPAND, newR));
    });

    setCOLS((c) => {
      const newC = c + delta;
      return Math.max(baseCols, Math.min(baseCols + MAX_EXPAND, newC));
    });
  };

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3, md: 4 },
        height: "100vh",
        backgroundImage: `url(${mainBg.src})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        position: "relative",
      }}
      onWheel={handleWheel}
    >
      <Typography
        variant={isMobile ? "h6" : "h4"}
        gutterBottom
        letterSpacing={8}
        textAlign="center"
      >
        CONWAY&apos;S GAME OF LIFE
      </Typography>

      {/* CONTROLS */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 1,
          mb: "1rem",
        }}
      >
        <Button
          variant="contained"
          color={running ? "error" : "success"}
          startIcon={running ? <StopIcon /> : <PlayArrowIcon />}
          onClick={handleToggleRunning}
        >
          {running ? "Pause" : "Play"}
        </Button>
        <Button
          variant="outlined"
          color="warning"
          onClick={handleStep}
          disabled={running}
          startIcon={<KeyboardTabIcon />}
        >
          Step
        </Button>
        <Button
          variant="outlined"
          color="info"
          startIcon={<ShuffleIcon />}
          onClick={handleRandomize}
        >
          Randomize
        </Button>
        <Button
          variant="contained"
          color="error"
          startIcon={<ClearIcon />}
          onClick={handleClear}
        >
          Clear
        </Button>
      </Box>

      {/* SLIDERS */}
      <Stack
        direction={{ xs: "row", sm: "row" }}
        spacing={2}
        justifyContent="center"
        alignItems="center"
        sx={{ mb: 3, px: 5 }}
      >
        <Paper
          sx={{
            p: 2,
            bgcolor: "grey.900",
            borderRadius: 2,
            flex: 1,
          }}
          elevation={3}
        >
          <Typography
            variant={isMobile ? "body2" : "body1"}
            textAlign="center"
            color="#fff"
            sx={{ fontWeight: "bold" }}
          >
            Simulation Speed (ms)
          </Typography>
          <Slider
            value={tickMs}
            onChange={(_: any, val: number) => setTickMs(val as number)}
            step={100}
            min={100}
            max={1000}
            valueLabelDisplay="auto"
          />
        </Paper>
        <Paper
          sx={{
            p: 2,
            bgcolor: "grey.900",
            borderRadius: 2,
            flex: 1,
          }}
          elevation={3}
        >
          <Typography
            variant={isMobile ? "body2" : "body1"}
            textAlign="center"
            color="#fff"
            sx={{ fontWeight: "bold" }}
          >
            Grid Expansion Factor
          </Typography>
          <Slider
            value={expandFactor}
            onChange={(_: any, val: number) => {
              const newVal = val as number;
              setExpandFactor(newVal);
              setROWS(DEFAULT_ROWS + newVal);
              setCOLS(DEFAULT_COLS + newVal);
            }}
            step={1}
            min={MIN_EXPAND}
            max={MAX_EXPAND}
            valueLabelDisplay="auto"
          />
        </Paper>
      </Stack>

      {/* GRID CELLS */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          overflowX: "auto",
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: `repeat(${COLS}, minmax(10px, 2.5vw))`,
            gap: { xs: 2, md: 1 },
            p: 1,
            bgcolor: "grey.900",
            borderRadius: 2,
            boxShadow: 3,
          }}
        >
          {grid.map((row, r) =>
            row.map((cell, c) => (
              <Box
                key={`${r}-${c}`}
                onClick={() => handleCellClick(r, c)}
                sx={{
                  width: "min(2.5vw, 20px)",
                  height: "min(2.5vw, 20px)",
                  bgcolor: cell ? "success.main" : "grey.800",
                  borderRadius: 1,
                  border: "1px solid",
                  borderColor: "grey.700",
                  cursor: "pointer",
                  transition: "0.2s all",
                  "&:hover": { transform: "scale(1.1)", opacity: 0.8 },
                }}
              />
            ))
          )}
        </Box>
      </Box>
    </Box>
  );
}
