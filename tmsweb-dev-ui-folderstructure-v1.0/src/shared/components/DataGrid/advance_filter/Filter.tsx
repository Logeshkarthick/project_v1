"use client";

import React, { ChangeEvent, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import Button from "@mui/material/Button";
import Badge from "@mui/material/Badge";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";
import ClearIcon from "@mui/icons-material/Clear";
import { Circle, ListFilter } from "lucide-react";
import {
  Checkbox,
  Divider,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  List as VList,
  AutoSizer,
  CellMeasurer,
  CellMeasurerCache,
} from "react-virtualized";

import { useDispatch, useSelector } from "react-redux";
import {
  insertDatagrid,
  updateFilterType,
} from "@/redux/Features/datagrid/datagridSlice";
import { RootState } from "@/redux/store";
import { useGridField } from "@/shared/hooks/DataGrid/useGridFieldClient";
import { GridColDef } from "@mui/x-data-grid";

interface AccessContext {
  role: string[];
}

interface FilterSectionProps {
  filterCategories: GridColDef[];
  initialSelectedCategory: string;
  entity: string;
  context: AccessContext;
}

const Filter: React.FC<FilterSectionProps> = ({
  filterCategories,
  initialSelectedCategory,
  entity,
  context,
}) => {
  const [open, setOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(
    initialSelectedCategory,
  );
  const [search, setSearch] = useState("");
  const [checkedTasks, setCheckedTasks] = useState<string[]>([]);

  const filterDataMap =
    useSelector((state: RootState) => state.datagrid.map) ?? {};
  const dispatch = useDispatch();

  // SOURCE OF TRUTH
  const [advanceFilterData, setAdvanceFilterData] = useState<
    Record<string, string[]>
  >({});

  const cache = useRef(
    new CellMeasurerCache({
      fixedWidth: true,
      defaultHeight: 40,
    }),
  );

  // const { data } = useGridColumnField(entity, selectedCategory);
  // const tasks: string[] = data?.fieldList ?? [];

  const service = entity;
  const field = selectedCategory;

  const { data } = useGridField(service, field, context);
  const tasks: string[] = data ?? [];

  const filteredTasks = tasks.filter((ts) =>
    ts.toLowerCase().includes(search.toLowerCase()),
  );

  // ----------------------------
  // HELPERS
  // ----------------------------
  const getSelectedValues = (field: string) => advanceFilterData[field] || [];

  const getSelectedCount = (field: string) => getSelectedValues(field).length;

  // ----------------------------
  // TAB CHANGE
  // ----------------------------
  const handleCategoryChange = (field: string) => {
    setSelectedCategory(field);
    setSearch("");
    setCheckedTasks(advanceFilterData[field] || []);
  };

  // ----------------------------
  // CHECKBOX TOGGLE (LIVE UPDATE)
  // ----------------------------
  const toggleTask = (value: string) => {
    setCheckedTasks((prev) => {
      const updated = prev.includes(value)
        ? prev.filter((v) => v !== value)
        : [...prev, value];

      // 🔥 LIVE BADGE UPDATE
      setAdvanceFilterData((map) => ({
        ...map,
        [selectedCategory]: updated,
      }));

      return updated;
    });
  };

  // ----------------------------
  // SELECT ALL
  // ----------------------------
  const handleSelectAll = (e: ChangeEvent<HTMLInputElement>) => {
    const updated = e.target.checked ? filteredTasks : [];

    setCheckedTasks(updated);
    setAdvanceFilterData((prev) => ({
      ...prev,
      [selectedCategory]: updated,
    }));
  };

  // ----------------------------
  // CLEAR CURRENT TAB
  // ----------------------------
  const handleClearTab = (field: string) => {
    setAdvanceFilterData((prev) => ({
      ...prev,
      [field]: [],
    }));

    if (field === selectedCategory) {
      setCheckedTasks([]);
    }
  };

  // ----------------------------
  // APPLY (NO STATE CHANGE, JUST FINALIZE)
  // ----------------------------
  const handleApply = () => {
    // console.log("FINAL PAYLOAD", {
    //   map: Object.fromEntries(
    //     Object.entries(advanceFilterData).filter(([_, v]) => v.length > 0)
    //   ),
    // });

    dispatch(
      insertDatagrid(
        Object.fromEntries(
          Object.entries(advanceFilterData).filter(([, v]) => v.length > 0),
        ),
      ),
    );
  };

  const handleAdvanceFilterOpen = () => {
    setOpen(true);
    dispatch(updateFilterType("advance"));
  };

  const handleAdvanceFilterClose = () => {
    setOpen(false);
    if (
      filterDataMap &&
      typeof filterDataMap === "object" &&
      Object.keys(filterDataMap).length === 0
    ) {
      dispatch(updateFilterType("normal"));
    } else {
      dispatch(updateFilterType("advance"));
    }
  };

  // ----------------------------
  // DRAWER UI
  // ----------------------------
  const DrawerList = (
    <Box display="flex" height="100%" width="620px">
      {/* LEFT PANEL */}
      <Box width="30%" bgcolor="#f9f9f9" p={2}>
        <Typography variant="h6" gutterBottom>
          Filter
        </Typography>
        <Divider />

        <List>
          {filterCategories.map((category) => {
            const count = getSelectedCount(category.field) ?? 0;
            const values = getSelectedValues(category.field) ?? [];

            return (
              <ListItemButton
                key={category.field}
                selected={selectedCategory === category.field}
                onClick={() => handleCategoryChange(category.field)}
                sx={{
                  borderRadius: 1,
                  mb: 1,
                  fontWeight: count > 0 ? "bold" : "normal",
                  "&.Mui-selected": {
                    bgcolor: "#1976d2",
                    color: "#fff",
                  },
                }}
              >
                <ListItemText
                  primary={
                    <Box
                      display="flex"
                      alignItems="center"
                      justifyContent="space-between"
                      width="100%"
                    >
                      <Typography>{category.headerName}</Typography>

                      <Box display="flex" alignItems="center" gap={1}>
                        {count > 0 && (
                          <Tooltip
                            title={
                              values.length ? values.join(", ") : "No values"
                            }
                          >
                            <Badge badgeContent={count} color="secondary" />
                          </Tooltip>
                        )}

                        {count > 0 && (
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleClearTab(category.field);
                            }}
                          >
                            <ClearIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Box>
                    </Box>
                  }
                />
              </ListItemButton>
            );
          })}
        </List>
      </Box>

      {/* RIGHT PANEL */}
      <Box width="70%" p={2} display="flex" flexDirection="column">
        <TextField
          fullWidth
          placeholder="Search"
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ mb: 2 }}
        />

        <Box display="flex" alignItems="center" mb={1}>
          <Checkbox
            checked={
              filteredTasks.length > 0 &&
              filteredTasks.length === checkedTasks.length
            }
            onChange={handleSelectAll}
          />
          <Typography>Select All</Typography>
        </Box>

        <Box flex={1}>
          <AutoSizer>
            {({ width, height }) => (
              <VList
                width={width}
                height={height}
                rowCount={filteredTasks.length}
                rowHeight={cache.current.rowHeight}
                deferredMeasurementCache={cache.current}
                rowRenderer={({ key, index, style, parent }) => {
                  const value = filteredTasks[index];
                  return (
                    <CellMeasurer
                      key={key}
                      cache={cache.current}
                      parent={parent}
                      columnIndex={0}
                      rowIndex={index}
                    >
                      <Box sx={style} display="flex" alignItems="center">
                        <Checkbox
                          checked={checkedTasks.includes(value)}
                          onChange={() => toggleTask(value)}
                        />
                        <Typography>{value}</Typography>
                      </Box>
                    </CellMeasurer>
                  );
                }}
              />
            )}
          </AutoSizer>
        </Box>

        <Stack direction="row" justifyContent="flex-end" mt={2}>
          <Button
            variant="contained"
            // disabled={isApplyDisabled}
            onClick={handleApply}
            sx={{
              background: "linear-gradient(to right, #4facfe, #00f2fe)",
              borderRadius: 20,
              px: 4,
            }}
          >
            Apply
          </Button>
        </Stack>
      </Box>
    </Box>
  );

  return (
    <div>
      {Object?.keys(filterDataMap)?.length === 0 ? (
        <ListFilter
          size={16}
          className="hover:cursor-pointer"
          onClick={handleAdvanceFilterOpen}
        />
      ) : (
        <div
          onClick={handleAdvanceFilterOpen}
          className="relative inline-block hover:cursor-pointer"
        >
          <ListFilter size={16} />
          <span className="absolute -top-1 -right-1 block w-2 h-2 bg-blue-500 rounded-full"></span>
        </div>
      )}

      <Drawer anchor="right" open={open} onClose={handleAdvanceFilterClose}>
        {DrawerList}
      </Drawer>
    </div>
  );
};

export default Filter;
