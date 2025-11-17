'use client'

import { useState, useEffect } from 'react'
import { initDB, saveGrid, loadGrid, saveCheckins, loadCheckins } from '@/lib/indexeddb'
import QuoteOfTheDay from './QuoteOfTheDay'

// ============================================================================
// Constants & Types
// ============================================================================

const GRID_SIZE = 9
const TOTAL_CELLS = 81
const CENTER_ROW = 4
const CENTER_COL = 4
const UNMAPPED_START_POSITION = 73 // After 1 center + 8 pillars + 64 actions

interface CellData {
  position: number
  content: string
  pillarIndex: number | null
  actionIndex: number | null
}

interface GridData {
  mainGoal: string
  cells: CellData[]
}

interface CheckinData {
  [date: string]: {
    [position: number]: boolean
  }
}

// ============================================================================
// Layout Calculation
// ============================================================================

const calculateLayout = (): Record<number, number> => {
  const centerIndex = CENTER_ROW * GRID_SIZE + CENTER_COL
  
  // Pillar positions (3x3 ring around center, excluding center)
  const pillarGridIndices = [
    (CENTER_ROW - 1) * GRID_SIZE + CENTER_COL,           // Top
    (CENTER_ROW - 1) * GRID_SIZE + (CENTER_COL + 1),    // Top-right
    CENTER_ROW * GRID_SIZE + (CENTER_COL + 1),          // Right
    (CENTER_ROW + 1) * GRID_SIZE + (CENTER_COL + 1),    // Bottom-right
    (CENTER_ROW + 1) * GRID_SIZE + CENTER_COL,          // Bottom
    (CENTER_ROW + 1) * GRID_SIZE + (CENTER_COL - 1),    // Bottom-left
    CENTER_ROW * GRID_SIZE + (CENTER_COL - 1),          // Left
    (CENTER_ROW - 1) * GRID_SIZE + (CENTER_COL - 1),   // Top-left
  ]
  
  const usedIndices = new Set([centerIndex, ...pillarGridIndices])
  const gridIndexToPosition: Record<number, number> = {}
  
  // Map center (position 0)
  gridIndexToPosition[centerIndex] = 0
  
  // Map pillars (positions 1-8)
  for (let i = 0; i < 8; i++) {
    gridIndexToPosition[pillarGridIndices[i]] = i + 1
  }
  
  // Map actions (positions 9-72) - each pillar gets 8 actions
  const actionOffsets = [
    { row: -2, col: -2 }, { row: -2, col: -1 }, { row: -2, col: 0 }, { row: -2, col: 1 }, { row: -2, col: 2 },
    { row: -1, col: -2 }, { row: -1, col: 2 },
    { row: 0, col: -2 }, { row: 0, col: 2 },
    { row: 1, col: -2 }, { row: 1, col: 2 },
    { row: 2, col: -2 }, { row: 2, col: -1 }, { row: 2, col: 0 }, { row: 2, col: 1 }, { row: 2, col: 2 },
  ]
  
  for (let pillarIdx = 0; pillarIdx < 8; pillarIdx++) {
    const pillarRow = Math.floor(pillarGridIndices[pillarIdx] / GRID_SIZE)
    const pillarCol = pillarGridIndices[pillarIdx] % GRID_SIZE
    
    for (let actionIdx = 0; actionIdx < 8; actionIdx++) {
      const logicalPos = 9 + pillarIdx * 8 + actionIdx
      let placed = false
      
      // Try to place near the pillar first
      for (const offset of actionOffsets) {
        const targetRow = pillarRow + offset.row
        const targetCol = pillarCol + offset.col
        
        if (targetRow >= 0 && targetRow < GRID_SIZE && targetCol >= 0 && targetCol < GRID_SIZE) {
          const targetIndex = targetRow * GRID_SIZE + targetCol
          
          if (!usedIndices.has(targetIndex)) {
            gridIndexToPosition[targetIndex] = logicalPos
            usedIndices.add(targetIndex)
            placed = true
            break
          }
        }
      }
      
      // If couldn't place near pillar, find any available cell
      if (!placed) {
        for (let i = 0; i < TOTAL_CELLS; i++) {
          if (!usedIndices.has(i)) {
            gridIndexToPosition[i] = logicalPos
            usedIndices.add(i)
            break
          }
        }
      }
    }
  }
  
  return gridIndexToPosition
}

const GRID_LAYOUT = calculateLayout()

// ============================================================================
// Helper Functions
// ============================================================================

const createEmptyCell = (position: number): CellData => {
  let pillarIndex = null
  let actionIndex = null
  
  if (position === 0) {
    // Center cell
  } else if (position >= 1 && position <= 8) {
    // Pillar cell
    pillarIndex = position - 1
  } else {
    // Action cell
    pillarIndex = Math.floor((position - 9) / 8)
    actionIndex = (position - 9) % 8
  }
  
  return {
    position,
    content: '',
    pillarIndex,
    actionIndex,
  }
}

const createEmptyGrid = (): CellData[] => {
  return Array.from({ length: TOTAL_CELLS }, (_, i) => createEmptyCell(i))
}

const getUnmappedPosition = (gridIndex: number): number => {
  return UNMAPPED_START_POSITION + (gridIndex % 8)
}

const calculateBorders = (row: number, col: number): string => {
  const isInCenterBlock = row >= 3 && row <= 5 && col >= 3 && col <= 5
  
  let borderTop = 'border-t border-gray-300'
  let borderBottom = 'border-b border-gray-300'
  let borderLeft = 'border-l border-gray-300'
  let borderRight = 'border-r border-gray-300'
  
  // Sudoku-style borders separating 3x3 sub-boxes
  if (row === 3 || row === 6) {
    borderTop = 'border-t-4 border-t-gray-500'
  }
  if (col === 3 || col === 6) {
    borderLeft = 'border-l-4 border-l-gray-500'
  }
  
  // Thick borders around center 3x3 block
  if (row === 3 && col >= 3 && col <= 5) {
    borderTop = 'border-t-4 border-t-gray-500'
  } else if (row === 2 && col >= 3 && col <= 5) {
    borderBottom = 'border-b-4 border-b-gray-500'
  }
  
  if (row === 5 && col >= 3 && col <= 5) {
    borderBottom = 'border-b-4 border-b-gray-500'
  } else if (row === 6 && col >= 3 && col <= 5) {
    borderTop = 'border-t-4 border-t-gray-500'
  }
  
  if (col === 3 && row >= 3 && row <= 5) {
    borderLeft = 'border-l-4 border-l-gray-500'
  } else if (col === 2 && row >= 3 && row <= 5) {
    borderRight = 'border-r-4 border-r-gray-500'
  }
  
  if (col === 5 && row >= 3 && row <= 5) {
    borderRight = 'border-r-4 border-r-gray-500'
  } else if (col === 6 && row >= 3 && row <= 5) {
    borderLeft = 'border-l-4 border-l-gray-500'
  }
  
  return `${borderTop} ${borderBottom} ${borderLeft} ${borderRight}`
}

const isGrayCell = (row: number, col: number): boolean => {
  return (
    (row === 1 && (col === 1 || col === 4 || col === 7)) ||
    (row === 4 && (col === 1 || col === 7)) ||
    (row === 7 && (col === 1 || col === 4 || col === 7))
  )
}

const getBackgroundColor = (
  isCenter: boolean,
  isPillar: boolean,
  isGray: boolean,
  isCompleted: boolean
): string => {
  if (isCenter) return 'bg-yellow-300'
  if (isPillar || isGray) return 'bg-gray-200'
  if (isCompleted) return 'bg-green-100'
  return 'bg-white'
}

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  })
}

const changeDate = (currentDate: string, days: number): string => {
  const date = new Date(currentDate)
  date.setDate(date.getDate() + days)
  return date.toISOString().split('T')[0]
}

// ============================================================================
// Main Component
// ============================================================================

export default function HaradaGrid() {
  const [mainGoal, setMainGoal] = useState('')
  const [cells, setCells] = useState<CellData[]>([])
  const [editingCell, setEditingCell] = useState<number | string | null>(null)
  const [editValue, setEditValue] = useState('')
  const [checkins, setCheckins] = useState<CheckinData>({})
  const [checkDate, setCheckDate] = useState(new Date().toISOString().split('T')[0])

  // ============================================================================
  // Data Loading & Initialization
  // ============================================================================

  useEffect(() => {
    const loadData = async () => {
      try {
        await initDB()
        const savedGrid = await loadGrid()
        const savedCheckins = await loadCheckins()

        if (savedGrid) {
          setMainGoal(savedGrid.mainGoal)
          setCells(savedGrid.cells)
        } else {
          setCells(createEmptyGrid())
        }

        if (savedCheckins) {
          setCheckins(savedCheckins)
        }
      } catch (error) {
        console.error('Error loading from IndexedDB:', error)
        setCells(createEmptyGrid())
      }
    }

    loadData()
  }, [])

  // ============================================================================
  // Storage Functions
  // ============================================================================

  const saveToStorage = async (newMainGoal: string, newCells: CellData[]) => {
    try {
      await saveGrid({ mainGoal: newMainGoal, cells: newCells })
    } catch (error) {
      console.error('Error saving to IndexedDB:', error)
    }
  }

  const saveCheckinsToStorage = async (newCheckins: CheckinData) => {
    try {
      await saveCheckins(newCheckins)
    } catch (error) {
      console.error('Error saving checkins to IndexedDB:', error)
    }
  }

  // ============================================================================
  // Cell Update Functions
  // ============================================================================

  const updateCell = async (position: number, content: string) => {
    const newCells = [...cells]
    const existingCellIndex = newCells.findIndex(c => c.position === position)
    
    if (existingCellIndex >= 0) {
      newCells[existingCellIndex] = { ...newCells[existingCellIndex], content }
    } else {
      newCells.push(createEmptyCell(position))
      newCells[newCells.length - 1].content = content
    }
    
    setCells(newCells)
    const newMainGoal = position === 0 ? content : mainGoal
    setMainGoal(newMainGoal)
    await saveToStorage(newMainGoal, newCells)
    setEditingCell(null)
  }

  const updateUnmappedCell = async (gridIndex: number, content: string) => {
    const unmappedPosition = getUnmappedPosition(gridIndex)
    await updateCell(unmappedPosition, content)
  }

  // ============================================================================
  // Checkin Functions
  // ============================================================================

  const toggleCheckin = async (position: number) => {
    const currentStatus = checkins[checkDate]?.[position] || false
    const newCheckins = {
      ...checkins,
      [checkDate]: {
        ...(checkins[checkDate] || {}),
        [position]: !currentStatus,
      },
    }
    
    setCheckins(newCheckins)
    await saveCheckinsToStorage(newCheckins)
  }

  const toggleUnmappedCheckin = async (gridIndex: number) => {
    await toggleCheckin(getUnmappedPosition(gridIndex))
  }

  // ============================================================================
  // Cell Content & Status Functions
  // ============================================================================

  const getCellContent = (position: number): string => {
    const cell = cells.find(c => c.position === position)
    return cell?.content || ''
  }

  const getUnmappedCellContent = (gridIndex: number): string => {
    return getCellContent(getUnmappedPosition(gridIndex))
  }

  const isCellCompleted = (position: number): boolean => {
    return checkins[checkDate]?.[position] || false
  }

  const isUnmappedCellCompleted = (gridIndex: number): boolean => {
    return isCellCompleted(getUnmappedPosition(gridIndex))
  }

  // ============================================================================
  // Edit Functions
  // ============================================================================

  const startEdit = (position: number) => {
    setEditingCell(position)
    setEditValue(getCellContent(position))
  }

  const saveEdit = async () => {
    if (editingCell !== null && typeof editingCell === 'number') {
      await updateCell(editingCell, editValue)
    }
  }

  // ============================================================================
  // Date Navigation Functions
  // ============================================================================

  const goToPreviousDay = () => setCheckDate(changeDate(checkDate, -1))
  const goToNextDay = () => setCheckDate(changeDate(checkDate, 1))
  const goToToday = () => setCheckDate(new Date().toISOString().split('T')[0])

  // ============================================================================
  // Render
  // ============================================================================

  if (cells.length === 0) {
    return null // Loading
  }

  return (
    <div className="space-y-6">
      <QuoteOfTheDay />
      
      <div className="bg-white p-4 md:p-6">
        {/* Header with Date Navigation */}
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="mt-1 text-xs text-gray-500">
              Click any cell to edit • Double-click to edit • Click action cells to check off
            </p>
          </div>
          
          <div className="flex flex-col gap-2">
            <label className="block text-xs font-medium text-gray-700">
              Check-in Date
            </label>
            <div className="flex items-center gap-2">
              <button
                onClick={goToPreviousDay}
                className="p-2 rounded-md border border-gray-300 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400"
                aria-label="Previous day"
              >
                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              
              <div className="flex-1 flex items-center gap-2">
                <input
                  type="date"
                  value={checkDate}
                  onChange={(e) => setCheckDate(e.target.value)}
                  className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-400"
                />
                <span className="text-xs text-gray-600 font-medium whitespace-nowrap">
                  {formatDate(checkDate)}
                </span>
              </div>
              
              <button
                onClick={goToNextDay}
                className="p-2 rounded-md border border-gray-300 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400"
                aria-label="Next day"
              >
                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              
              <button
                onClick={goToToday}
                className="px-3 py-2 rounded-md bg-gray-100 hover:bg-gray-200 text-xs font-medium text-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400"
                title="Jump to today"
              >
                Today
              </button>
            </div>
          </div>
        </div>

        {/* Grid */}
        <div className="overflow-x-auto -mx-4 md:mx-0">
          <div className="inline-block min-w-full px-4 md:px-0">
            <div className="grid grid-cols-9 border-2 border-gray-400" style={{ maxWidth: '100%' }}>
              {Array.from({ length: TOTAL_CELLS }).map((_, gridIndex) => {
                const position = GRID_LAYOUT[gridIndex]
                const row = Math.floor(gridIndex / GRID_SIZE)
                const col = gridIndex % GRID_SIZE
                const borderClasses = calculateBorders(row, col)

                // Handle unmapped cells
                if (position === undefined) {
                  const isEditingUnmapped = editingCell === `unmapped-${gridIndex}`
                  const unmappedContent = getUnmappedCellContent(gridIndex)
                  const isUnmappedCompleted = isUnmappedCellCompleted(gridIndex)
                  const bgColor = isUnmappedCompleted ? 'bg-green-100' : 'bg-white'

                  return (
                    <div
                      key={gridIndex}
                      className={`aspect-square ${bgColor} ${borderClasses} p-1 md:p-2 text-sm md:text-base relative cursor-pointer hover:bg-opacity-80 transition-colors min-h-[40px] md:min-h-[60px] font-semibold`}
                      onClick={() => !isEditingUnmapped && toggleUnmappedCheckin(gridIndex)}
                      onDoubleClick={() => {
                        if (!isEditingUnmapped) {
                          setEditingCell(`unmapped-${gridIndex}`)
                          setEditValue(unmappedContent)
                        }
                      }}
                    >
                      {isEditingUnmapped ? (
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={() => updateUnmappedCell(gridIndex, editValue)}
                          onKeyDown={async (e) => {
                            if (e.key === 'Enter') {
                              await updateUnmappedCell(gridIndex, editValue)
                            } else if (e.key === 'Escape') {
                              setEditingCell(null)
                              setEditValue('')
                            }
                          }}
                          className="w-full h-full text-sm md:text-base font-semibold border-none outline-none bg-transparent p-1 text-center"
                          autoFocus
                        />
                      ) : (
                        <div className="h-full flex items-center justify-center text-center p-1 relative">
                          <span className="line-clamp-3 text-gray-900 leading-tight font-semibold">
                            {unmappedContent || <span className="text-gray-400 text-xs md:text-sm">Click to edit</span>}
                          </span>
                          {isUnmappedCompleted && (
                            <span className="absolute top-1 right-1 text-green-600 font-bold text-sm">✓</span>
                          )}
                        </div>
                      )}
                    </div>
                  )
                }

                // Handle mapped cells
                const content = getCellContent(position)
                const isCenter = position === 0
                const isPillar = position >= 1 && position <= 8
                const isCompleted = isCellCompleted(position)
                const isEditing = editingCell === position
                const isGray = isGrayCell(row, col)
                const bgColor = getBackgroundColor(isCenter, isPillar, isGray, isCompleted)

                return (
                  <div
                    key={gridIndex}
                    className={`
                      aspect-square p-1 md:p-2 text-sm md:text-base relative
                      ${borderClasses} ${bgColor} font-semibold
                      ${isCenter ? 'font-bold' : ''}
                      cursor-pointer hover:bg-opacity-80 transition-colors
                      min-h-[40px] md:min-h-[60px]
                    `}
                    onClick={() => {
                      if (!isEditing) {
                        if (!isCenter && !isPillar) {
                          toggleCheckin(position)
                        } else {
                          startEdit(position)
                        }
                      }
                    }}
                    onDoubleClick={() => !isEditing && startEdit(position)}
                  >
                    {isEditing ? (
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={saveEdit}
                        onKeyDown={async (e) => {
                          if (e.key === 'Enter') {
                            await saveEdit()
                          } else if (e.key === 'Escape') {
                            setEditingCell(null)
                          }
                        }}
                        className="w-full h-full text-sm md:text-base font-semibold border-none outline-none bg-transparent p-1"
                        autoFocus
                      />
                    ) : (
                      <div className="h-full flex items-center justify-center text-center p-1">
                        <span className="line-clamp-3 text-gray-900 leading-tight font-semibold">
                          {content || <span className="text-gray-400 text-xs md:text-sm">Click to edit</span>}
                        </span>
                        {isCompleted && !isCenter && !isPillar && (
                          <span className="absolute top-1 right-1 text-green-600 font-bold text-sm">✓</span>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-6 text-sm text-gray-600">
          <p className="mb-2"><strong>Instructions:</strong></p>
          <ul className="list-disc list-inside space-y-1">
            <li>Double-click any cell to edit</li>
            <li>Click action cells (white) to mark as complete for today</li>
            <li>Center cell (yellow) = Your main goal</li>
            <li>Pillar cells (gray) = 8 supporting pillars</li>
            <li>Action cells (white) = Daily tasks (8 per pillar)</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
