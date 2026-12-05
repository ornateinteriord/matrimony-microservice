import React, { useMemo, useState } from "react";
import DataTable from "react-data-table-component";
import {
  Box,
  Card,
  Divider,
  Paper,
  Stack,
  TablePagination,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { SANGAM_TOKENS } from "../../theme/theme";

interface PaginationModel {
  page: number;
  pageSize: number;
}

interface PaginationDataTableProps {
  columns: any[];
  data: any[];
  customStyles?: any;
  isLoading?: boolean;
  totalRows?: number;
  paginationModel?: PaginationModel;
  setPaginationModel?: React.Dispatch<React.SetStateAction<PaginationModel>>;
  rowsPerPageOptions?: number[];
  noDataComponent?: React.ReactNode;
  progressComponent?: React.ReactNode;
  paginationServer?: boolean;
  disablePagination?: boolean;
  mobileCardRenderer?: (row: any, index: number) => React.ReactNode;
  [key: string]: any;
}

const isActionColumn = (colName: string) =>
  /action|upgrade|renew|verify|image|status/i.test(colName);

const DefaultMobileCard: React.FC<{
  row: any;
  index: number;
  columns: any[];
}> = ({ row, index, columns }) => {
  const safeCols = columns.filter((col) => {
    const name = String(col?.name || "");
    return name && !/^sl\.?\s*no$/i.test(name.trim());
  });

  const actionCols = safeCols.filter((col) => isActionColumn(String(col?.name || "")));
  const detailCols = safeCols.filter((col) => !isActionColumn(String(col?.name || "")));

  const renderColValue = (col: any) => {
    if (typeof col.cell === "function") {
      return col.cell(row, index);
    }
    if (typeof col.selector === "function") {
      const val = col.selector(row, index);
      return val !== undefined && val !== null && val !== "" ? String(val) : "-";
    }
    return "-";
  };

  const titleCol = detailCols[0];
  const restDetailCols = detailCols.slice(1);

  return (
    <Card
      elevation={0}
      sx={{
        p: 2,
        borderRadius: "14px",
        backgroundColor: SANGAM_TOKENS.card,
        border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
        boxShadow: "0 4px 14px rgba(136, 19, 55, 0.04)",
      }}
    >
      {titleCol && (
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1, mb: 1.25 }}>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              variant="caption"
              sx={{
                display: "block",
                color: SANGAM_TOKENS.inkMuted,
                fontSize: "0.7rem",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
              }}
            >
              {titleCol.name}
            </Typography>
            <Box
              sx={{
                fontWeight: 700,
                color: SANGAM_TOKENS.midnightInk,
                fontSize: "0.95rem",
                overflowWrap: "anywhere",
              }}
            >
              {renderColValue(titleCol)}
            </Box>
          </Box>
          {actionCols
            .filter((col) => /^status|image status$/i.test(String(col?.name || "").trim()))
            .map((col, idx) => (
              <Box key={`${col.name}-${idx}`} sx={{ flexShrink: 0 }}>
                {renderColValue(col)}
              </Box>
            ))}
        </Box>
      )}

      {restDetailCols.length > 0 && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 1.25,
            py: 1,
            borderTop: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          }}
        >
          {restDetailCols.map((col, idx) => (
            <Box key={`${col.name}-${idx}`} sx={{ minWidth: 0 }}>
              <Typography
                variant="caption"
                sx={{
                  display: "block",
                  color: SANGAM_TOKENS.inkMuted,
                  fontSize: "0.68rem",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                {col.name}
              </Typography>
              <Box
                sx={{
                  color: SANGAM_TOKENS.inkPrimary,
                  fontSize: "0.84rem",
                  fontWeight: 500,
                  overflowWrap: "anywhere",
                  mt: 0.25,
                }}
              >
                {renderColValue(col)}
              </Box>
            </Box>
          ))}
        </Box>
      )}

      {actionCols.filter((col) => !/^status|image status$/i.test(String(col?.name || "").trim())).length > 0 && (
        <>
          <Divider sx={{ borderColor: SANGAM_TOKENS.sandBorder, my: 1 }} />
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1, pt: 0.5 }}>
            {actionCols
              .filter((col) => !/^status|image status$/i.test(String(col?.name || "").trim()))
              .map((col, idx) => (
                <Box key={`${col.name}-act-${idx}`} sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                  {renderColValue(col)}
                </Box>
              ))}
          </Box>
        </>
      )}
    </Card>
  );
};

const PaginationDataTable: React.FC<PaginationDataTableProps> = ({
  columns,
  data = [],
  customStyles,
  isLoading = false,
  totalRows,
  paginationModel,
  setPaginationModel,
  rowsPerPageOptions = [6, 10, 15, 20, 50],
  noDataComponent = (
    <Typography padding={3} textAlign="center" sx={{ color: SANGAM_TOKENS.inkMuted }}>
      No data available
    </Typography>
  ),
  progressComponent = null,
  paginationServer = true,
  disablePagination = false,
  mobileCardRenderer,
  ...rest
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [localPagination, setLocalPagination] = useState<PaginationModel>({
    page: 0,
    pageSize: rowsPerPageOptions[0] || 10,
  });

  const activePagination = paginationModel || localPagination;
  const updatePagination = (updater: (prev: PaginationModel) => PaginationModel) => {
    if (setPaginationModel) {
      setPaginationModel(updater);
    } else {
      setLocalPagination(updater);
    }
  };

  const handlePageChange = (page: number) => {
    updatePagination((prev) => ({ ...prev, page: Math.max(0, page - 1) }));
  };

  const handleRowsPerPageChange = (pageSize: number) => {
    updatePagination((prev) => ({ ...prev, pageSize, page: 0 }));
  };

  const resolvedRows = useMemo(() => {
    if (!Array.isArray(data)) return [];
    if (disablePagination || paginationServer) return data;
    const start = activePagination.page * activePagination.pageSize;
    return data.slice(start, start + activePagination.pageSize);
  }, [data, disablePagination, paginationServer, activePagination.page, activePagination.pageSize]);

  const effectiveTotalRows = paginationServer
    ? (totalRows ?? data.length)
    : data.length;

  const safeRowsPerPageOptions = useMemo(() => {
    const base = new Set([...rowsPerPageOptions, activePagination.pageSize]);
    return Array.from(base).sort((a, b) => a - b);
  }, [rowsPerPageOptions, activePagination.pageSize]);

  if (isMobile) {
    return (
      <Box sx={{ mt: 2, width: "100%", maxWidth: "100%", overflowX: "clip" }}>
        {isLoading ? (
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: "14px",
              border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
              display: "flex",
              justifyContent: "center",
            }}
          >
            {progressComponent || (
              <Typography sx={{ color: SANGAM_TOKENS.inkMuted }}>Loading records...</Typography>
            )}
          </Paper>
        ) : resolvedRows.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              borderRadius: "14px",
              border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
              backgroundColor: SANGAM_TOKENS.card,
            }}
          >
            {noDataComponent}
          </Paper>
        ) : (
          <Stack spacing={1.5}>
            {resolvedRows.map((row, index) => {
              const globalIndex = paginationServer
                ? activePagination.page * activePagination.pageSize + index
                : index;
              const rowKey = row?._id || row?.registration_no || row?.promoter_id || row?.id || globalIndex;
              return (
                <React.Fragment key={rowKey}>
                  {mobileCardRenderer ? (
                    mobileCardRenderer(row, globalIndex)
                  ) : (
                    <DefaultMobileCard row={row} index={globalIndex} columns={columns} />
                  )}
                </React.Fragment>
              );
            })}
          </Stack>
        )}

        {!disablePagination && effectiveTotalRows > 0 && (
          <Paper
            elevation={0}
            sx={{
              mt: 1.5,
              borderRadius: "14px",
              border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
              backgroundColor: SANGAM_TOKENS.card,
              overflow: "hidden",
            }}
          >
            <TablePagination
              component="div"
              count={effectiveTotalRows}
              page={Math.min(
                activePagination.page,
                Math.max(0, Math.ceil(effectiveTotalRows / activePagination.pageSize) - 1)
              )}
              onPageChange={(_, newPage) => updatePagination((prev) => ({ ...prev, page: newPage }))}
              rowsPerPage={activePagination.pageSize}
              onRowsPerPageChange={(e) => handleRowsPerPageChange(parseInt(e.target.value, 10))}
              rowsPerPageOptions={safeRowsPerPageOptions}
              labelRowsPerPage="Rows:"
              sx={{
                "& .MuiTablePagination-toolbar": {
                  px: 1,
                  minHeight: 48,
                  flexWrap: "wrap",
                },
              }}
            />
          </Paper>
        )}
      </Box>
    );
  }

  return (
    <Paper
      elevation={0}
      sx={{
        mt: 2,
        borderRadius: "14px",
        border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
        overflow: "hidden",
        backgroundColor: SANGAM_TOKENS.card,
      }}
    >
      <DataTable
        columns={columns}
        data={data}
        customStyles={customStyles}
        pagination={!disablePagination}
        paginationServer={paginationServer}
        paginationTotalRows={effectiveTotalRows}
        paginationDefaultPage={activePagination.page + 1}
        onChangePage={handlePageChange}
        onChangeRowsPerPage={handleRowsPerPageChange}
        paginationPerPage={activePagination.pageSize}
        paginationRowsPerPageOptions={safeRowsPerPageOptions}
        paginationComponentOptions={{
          rowsPerPageText: "Rows per page:",
          rangeSeparatorText: "of",
          noRowsPerPage: false,
        }}
        noDataComponent={noDataComponent}
        progressPending={isLoading}
        progressComponent={progressComponent}
        persistTableHead
        highlightOnHover
        {...rest}
      />
    </Paper>
  );
};

export default PaginationDataTable;
