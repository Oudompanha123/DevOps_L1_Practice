"use client";
import { useEffect, useState } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import fetchMaterialData from "@/entities/material/api/fetchMaterialAction";
import CreateMultipleMaterial from "@/entities/material/api/createMaterialMultipleAction";
import { getAllMemberForMaterialCreateService } from "@/entities/member/api/memberService";
import deleteMaterialMultiple from "@/entities/material/api/deleteMaterialMultipleAction";
import fetchMaterialCount from "@/entities/material/api/fetchCountMaterialAction";
import { CountMaterialComponent } from "@/widgets/material-board/ui/CountMaterailComponent";
import { getAllAssetNoPageAction } from "@/entities/asset/api/handleAssetInput";
import { Button } from "@/shared/ui/kit/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { searchMaterialByName } from "@/entities/material/api/materialService";
import { SearchMaterialComponent } from "@/features/material/search";
import { MaterialTable } from "@/widgets/material-board/ui/MaterialTable";

interface MaterialComponentProps {
  id: string | number;
  searchParams?: { query?: string };
  userRole: string;
  userId: number;
  endDate?: string;
}

export default function MaterialComponent({
  id,
  searchParams,
  userRole,
  userId,
  endDate,
}: MaterialComponentProps) {
  const [data, setData] = useState(null);
  const [dataCount, setDataCount] = useState<any>();
  const [asset, setDataAsset] = useState<any>();
  const [rows, setRows] = useState([]);
  const [checkedRows, setCheckedRows] = useState([]);
  const [selectAllChecked, setSelectAllChecked] = useState(false);
  const [memberData, setMemberData] = useState<any>();
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [errors, setErrors] = useState([]);
  const [searchMaterial, setSearchMaterial] = useState([]);
  const [searchQuery, setSearchQuery] = useState(searchParams?.query || "");
  const [isLoading, setIsLoading] = useState(false);
  const [searchInput, setSearchInput] = useState(""); // Define searchInput state
  const [cancelUpdate, setCancelUpdate] = useState(false);
  // the end date in form 2024-11-27T01:33:23.572
  let query = searchQuery;
  const dataOfMaterial = query === "" || query == null ? data : searchMaterial;

  const searchNameMaterial = async () => {
    const res = await searchMaterialByName(query, id);
    setSearchMaterial(res?.payload);
  };

  const fetchMaterial = async () => {
    const res = await fetchMaterialData(id);
    setData(res?.payload);
  };

  const fatchAsset = async () => {
    const res = await getAllAssetNoPageAction();
    setDataAsset(res?.payload);
  };

  const fetchCountMaterial = async () => {
    const res = await fetchMaterialCount(id);
    setDataCount(res?.payload);
  };

  const fetchData = async () => {
    const res = await getAllMemberForMaterialCreateService();
    setMemberData(res?.payload);
  };

  useEffect(() => {
    // each loader fails on its own (e.g. a 404 when the event has no materials yet)
    [fetchMaterial, fetchData, fatchAsset, fetchCountMaterial].forEach((load) => load().catch((err) => console.error(err)));
    // refetch only after something changed on the server (save, update, delete);
    // ticking checkboxes or opening the delete dialog doesn't reload the list
  }, [saveSuccess, cancelUpdate]);

  useEffect(() => {
    searchNameMaterial().catch((err) => console.error(err));
  }, [query]);

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  // patch one new (unsaved) row, e.g. updateNewRow("new_1", { qty: "5" })
  const updateNewRow = (rowId, patch) => {
    setRows((prevRows) =>
      prevRows.map((row) => (row.id === rowId ? { ...row, ...patch } : row))
    );
  };

  const removeNewRow = (rowId) => {
    setRows((prevRows) => prevRows.filter((row) => row.id !== rowId));
  };

  const handleSelectAllChange = (checked: boolean) => {
    setSelectAllChecked(checked);
    // saved rows (materialId) and new rows (id)
    setCheckedRows(checked ? [...(data || []), ...(rows || [])].map((row) => row.id || row.materialId) : []);
  };

  const addNewRow = () => {
    const newRow = {
      id: `new_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      materialName: "",
      qty: "",
      unit: "",
      dueDate: "",
      handler: "",
      supporters: "",
      status: "Pending",
      inputValue: "",
    };
    setRows([...rows, newRow]);
    setSaveSuccess(false);
  };

  const handleCheckboxChange = (id) => {
    setCheckedRows((prevCheckedRows) =>
      prevCheckedRows.includes(id)
        ? prevCheckedRows.filter((rowId) => rowId !== id)
        : [...prevCheckedRows, id]
    );
  };

  const handleCancelUpdate = () => {
    // functional update so two quick calls both trigger a refetch
    setCancelUpdate((prev) => !prev);
  };

  const deleteSelectedRows = async () => {
    const idsToDelete = checkedRows.filter(
      (id) => !id.toString().startsWith("new_")
    );
    const newIds = checkedRows.filter((id) => id.toString().startsWith("new_"));

    try {
      if (idsToDelete.length > 0) {
        await deleteMaterialMultiple(idsToDelete);
      }
      // Filter out deleted IDs from data, if data exists
      if (data) {
        setData(data.filter((row) => !idsToDelete.includes(row.materialId)));
      }
      // Filter out new rows with 'new_' prefix from rows
      setRows(rows.filter((row) => !newIds.includes(row.id)));
      setCheckedRows([]);
      success("Selected materials deleted.");
      setSelectAllChecked(false); // Uncheck the "Select All" checkbox
      handleClearSearch();
      if (idsToDelete.length > 0) handleCancelUpdate(); // reload list and counts
      // alert("Selected materials deleted successfully!");
    } catch (error) {
      console.error("Error deleting materials:", error);
      toast.error("Can't delete the selected materials. Please try again.");
      setIsLoading(false);
      return false; // keep the confirmation open
      // alert("Failed to delete materials.");
    }
  };

  const validateInputs = (list) => {
    const today = new Date().toISOString().split("T")[0];
    let formIsValid = true;

    const newErrors = list.map((item) => {
      const error = { name: "", qty: "", unit: "", dueDate: "" };
      if (!item.materialName) {
        error.name = "Name is required.";
      }
      if (!item.qty || isNaN(item.qty)) {
        error.qty = "Quantity must be a number.";
      }
      if (!item.unit) {
        error.unit = "Unit is required.";
      } 
      if (!item.dueDate) {
        formIsValid = false;
        error.dueDate = "Due date is required.";
      } else if (item.dueDate > endDate) {
        formIsValid = false;
        error.dueDate = `Due date must be before ${endDate}.`;
      } else if (item.dueDate < today) {
        formIsValid = false;
        error.dueDate = "Due date cannot be in the past.";
      }
      return error;
    });

    setErrors(newErrors);
    return newErrors;
  };

  //handler save create new material in multiple in save button
  const handleSave = async () => {
    const materials = rows.map((row) => ({
      materialName: row.materialName,
      qty: row.qty,
      unit: row.unit,
      status: row.status,
      assignDate: new Date().toISOString().split("T")[0],
      dueDate: row.dueDate,
      handlerId: row.handler,
      eventId: id,
      supporters: row.supporterIds,
    }));

    // validate every row (name, qty, unit, due date) before sending anything
    const rowErrors = validateInputs(rows);
    if (rowErrors.some((e) => e.name || e.qty || e.unit || e.dueDate)) {
      error("Please fill in every required field.");
      return;
    }

    if (isLoading) return; // ignore double clicks while saving
    setIsLoading(true);
    try {
      await CreateMultipleMaterial(materials);
      success("Materials created.");
      setRows([]);
      setErrors([]);
      setSaveSuccess((prev) => !prev); // toggle so the list always refetches
    } catch (err) {
      console.error("Create material failed:", err);
      error(`Can't create the materials. ${typeof err === "string" ? err : err?.message ?? "Please check the data."}`);
    } finally {
      setIsLoading(false);
    }
  };

  const success = (message: string) => toast.success(message);
  const error = (message: string) => toast.error(message);

  const handleClearSearch = () => {
    setSearchQuery("");
    setSearchInput(""); // Clear search input state
    setSearchMaterial([]);
  };

  const canManage = userRole !== "ROLE_USER";

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold text-primary-text sm:text-2xl">Materials</h2>
      <CountMaterialComponent data={dataCount} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchMaterialComponent
          handleSearch={handleSearch}
          handleClearSearch={handleClearSearch}
          initialQuery={searchQuery}
        />
        <div className="flex flex-wrap gap-2">
          {/* delete both saved materials and unsaved new rows */}
          {checkedRows.length > 0 && (
            <Button variant="destructive" onClick={() => setIsDeleteDialogOpen(true)} disabled={isLoading} className="h-11 rounded-full px-5">
              <Trash2 aria-hidden="true" /> Delete ({checkedRows.length})
            </Button>
          )}
          {/* save the new rows in one request */}
          {rows.length > 0 && (
            <Button onClick={handleSave} disabled={isLoading} className="h-11 rounded-full bg-blue-ui px-5 hover:bg-blue-ui/90">
              {isLoading ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
              Save {rows.length > 1 ? `${rows.length} materials` : "material"}
            </Button>
          )}
          {canManage && (
            <Button variant="outline" onClick={addNewRow} className="h-11 rounded-full border-purple-text px-5 text-purple-text hover:bg-secondary hover:text-purple-text">
              <Plus aria-hidden="true" /> New Material
            </Button>
          )}
        </div>
      </div>
      <MaterialTable
        savedRows={dataOfMaterial}
        newRows={rows}
        newRowErrors={errors}
        updateNewRow={updateNewRow}
        removeNewRow={removeNewRow}
        checkedRows={checkedRows}
        onToggleChecked={handleCheckboxChange}
        selectAllChecked={selectAllChecked}
        onSelectAll={handleSelectAllChange}
        memberData={memberData}
        assets={asset}
        eventId={id}
        userRole={userRole}
        userId={userId}
        endDate={endDate}
        onChanged={handleCancelUpdate}
        isSearching={Boolean(query)}
      />

      <ConfirmDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        image="/images/delete.svg"
        title={`Delete ${checkedRows.length} selected material${checkedRows.length === 1 ? "" : "s"}?`}
        onConfirm={deleteSelectedRows}
      />
    </div>
  );
}
