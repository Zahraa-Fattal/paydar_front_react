/* eslint-disable indent */
/* eslint-disable comma-dangle */
import React, { useMemo, useReducer } from "react";
import { Table } from "@/components/table";
import BreadCrumb from "@/components/breadcrumb";
import { useTranslation } from "react-i18next";
import { branchesActions, initialValues, branchesReducer } from "@/reducers/branches";
import { useNavigate } from "react-router-dom";
//import PermissionDebug from "@/components/debug/PermissionDebug";
import { encryptId, Permissions, hasPermissionFunction } from "@/utils/helpers";
import DeleteModal from "@/components/shared/modals/deleteModal";
import { useBondsQueries } from "@/apis/bonds/query";
import { formatDateOrTime } from "@/utils/helpers";
import { apis } from "@/apis/bonds/api";
import { showSuccess } from "@/libs/react.toastify";
import { handleBackendErrors } from "@/utils/helpers";
import { Can } from "@/components/shared/can/can";
import { PERMISSION_ACTION, PERMISSION_GROUP } from "@/constants/constants";
import edit from "@assets/svgs/common/edit-menu.svg";
import show from "@assets/svgs/common/eye-menu.svg";
import deleteIcon from "@assets/svgs/table/trash.svg";
import DropdownMenu from "@/components/shared/dropdownMenu";
import { useForm } from "react-hook-form";
import SelectField from "@/components/shared/select";
import ControlledTimeField from "@/components/shared/controlledDatePicker";

export default function Vouchers() {
  const { t } = useTranslation();
  const [state, dispatch] = useReducer(branchesReducer, initialValues);
  const navigate = useNavigate();
  const { control, watch, reset } = useForm({
    defaultValues: { type: null, date_from: "", date_to: "" },
  });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const { data, isLoading, refetch } = useBondsQueries.GetAll({
    per_page: state.pageSize,
    page: state.pageIndex,
    type: watch("type"),
    date_from: watch("date_from"),
    date_to: watch("date_to"),
    cashier_id: "",
    search: state.searchValue,
  });
  const translateVoucherType = type => {
    switch (type) {
      case "pay":
        return t("voucher.pay");
      case "catch":
        return t("voucher.catch");
      case "salary":
        return t("voucher.salary");
      default:
        return type || "-";
    }
  };
  const rowData = useMemo(
    () =>
      data?.data?.map((item, index) => ({
        id: item.id,
        id_show: index + 1 + (state.pageIndex - 1) * state.pageSize,
        no: translateVoucherType(item.type) || "-",
        account: item.cashier?.name || "-",
        total: item.total + " " + t("code") || "-",
        date: formatDateOrTime({ input: item.date, type: "date" }),
        status: item.notes || "-",
        notes: item.description || "-",
        related_to_bill: item.related_to_bill,
      })) || [],
    // eslint-disable-next-line comma-dangle
    [data?.data]
  );
  // Table state

  // ✅ Handlers
  const handlePageSizeChange = newPageSize => {
    dispatch({ type: branchesActions.pageSize, payload: newPageSize });
  };

  const handlePreviousPage = () => {
    dispatch({ type: branchesActions.pageIndex, payload: state.pageIndex - 1 });
  };

  const handleNextPage = () => {
    dispatch({ type: branchesActions.pageIndex, payload: state.pageIndex + 1 });
  };

  const handleGotoPage = page => {
    dispatch({ type: branchesActions.pageIndex, payload: page });
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: "id_show",
        header: "#",
        enableColumnFilter: true,
      },
      {
        accessorKey: "no",
        header: t("voucher.type"),
        enableColumnFilter: true,
      },
      {
        accessorKey: "account",
        header: t("voucher.account"),
        enableColumnFilter: true,
      },
      {
        accessorKey: "total",
        header: t("voucher.total"),
        enableColumnFilter: true,
      },

      {
        accessorKey: "date",
        header: t("delayed.date"),
        enableColumnFilter: true,
      },
      {
        accessorKey: "status",
        header: t("voucher.statue"),
        enableColumnFilter: true,
      },
      {
        accessorKey: "notes",
        header: t("common.notes"),
        enableColumnFilter: true,
      },
    ],
    []
  );
  // Filter data based on search and column filters
  const bondTypes = React.useMemo(
    () => [
      { label: t("voucher.pay"), value: "pay" },
      { label: t("voucher.catch"), value: "catch" },
      { label: t("voucher.salary"), value: "salary" },
    ],
    [t]
  );
  const handleEdit = row => navigate(`/accounts/vouchers/${row.id}`);
  const handleShow = row => navigate(`/accounts/vouchers/${row.id}?show=true`);

  const handleDelete = row => {
    dispatch({ type: branchesActions.openDeleteModal, payload: true });
    dispatch({ type: branchesActions.isDeleteModalOpen, payload: true });
    dispatch({ type: branchesActions.selectedId, payload: row.id });
  };

  const handelDelete = async () => {
    try {
      dispatch({ type: branchesActions.isSending, payload: true });
      const response = await apis.deleteApi({ id: state.selectedId });
      dispatch({ type: branchesActions.closeDeleteModal });
      refetch();
      showSuccess(response?.data?.message);
      dispatch({ type: branchesActions.isSending, payload: false });
    } catch (error) {
      handleBackendErrors({ error });
      dispatch({ type: branchesActions.isSending, payload: 0 });
    }
  };

  const handelCloseModal = () => {
    dispatch({ type: branchesActions.selectedId, payload: 0 });
    dispatch({ type: branchesActions.closeDeleteModal });
    dispatch({ type: branchesActions.isDeleteModalOpen, payload: false });
  };
  const extraActions = row => {
    const menuItems = [
      {
        label: t("common.display"), // النص هنا
        icon: <img src={show} alt="show" />, // أيقونة فقط
        onClick: () => handleShow(row),
        show: hasPermissionFunction({
          group: PERMISSION_GROUP.Bond,
          type: PERMISSION_ACTION.index,
        }),
      },
      {
        label: t("common.edit"),
        icon: <img src={edit} alt="edit" />,
        onClick: () => handleEdit(row),
        show:
          !row.related_to_bill &&
          hasPermissionFunction({
            group: PERMISSION_GROUP.Bond,
            type: PERMISSION_ACTION.update,
          }),
      },
      {
        label: t("common.delete"),
        icon: <img src={deleteIcon} alt="delete" />,
        onClick: () => handleDelete(row),
        show:
          !row.related_to_bill &&
          hasPermissionFunction({
            group: PERMISSION_GROUP.Bond,
            type: PERMISSION_ACTION.delete,
          }),
      },
    ];
    return (
      <DropdownMenu items={menuItems} position="bottom-left" className="employee-actions-menu" />
    );
  };
  const onResetFilter = () => {
    reset();
    dispatch({ type: branchesActions.pageIndex, payload: 1 });
  };

  const filterItems = [
    {
      id: 1,
      component: (
        <div className="w-[300px]">
          <SelectField
            name="type"
            control={control}
            options={bondTypes}
            placeholder={t("voucher.voucher")}
          />
        </div>
      ),
    },
    {
      id: 1,
      component: (
        <div className="w-[300px]">
          <ControlledTimeField
            name="date_from"
            control={control}
            placeholder={t("holiday.startDate")}
          />
        </div>
      ),
    },
    {
      id: 2,
      component: (
        <div className="w-[300px]">
          <ControlledTimeField
            name="date_to"
            control={control}
            placeholder={t("holiday.endDate")}
          />
        </div>
      ),
    },
  ];
  return (
    <>
      <div>
        <BreadCrumb
          title={t("sidebar.vouchers")}
          link={"/accounts/vouchers"}
          onClick={() => navigate("/accounts/vouchers/add")}
          sticky={true}
          stickyTop="70px"
          buttonText={t("common.add")}
          hideBrimaryButton={
            !hasPermissionFunction({
              group: PERMISSION_GROUP.Bond,
              type: PERMISSION_ACTION.create,
            })
          }
        />
        <Table
          data={rowData}
          columns={columns}
          pageSize={state.pageSize}
          pageIndex={state.pageIndex}
          totalPages={data?.meta?.last_page}
          onPageSizeChange={handlePageSizeChange}
          onPreviousPage={handlePreviousPage}
          onNextPage={handleNextPage}
          onGotoPage={handleGotoPage}
          onEdit={handleEdit}
          onShow={handleShow}
          permissionGroup={Permissions.VOUCHERS}
          hasSearch={true}
          searchValue={state.searchValue}
          onDelete={handleDelete}
          onSearchChange={val => dispatch({ type: branchesActions.searchValue, payload: val })}
          searchPlaceholder={t("common.searchPlaceholder")}
          hasColumnFilters={false}
          isLoading={isLoading}
          useFullHeight={true}
          hasStickyBreadcrumb={true}
          extraActions={extraActions}
          onResetFilters={onResetFilter}
          filterElements={filterItems}
        />
      </div>
      {state.isDeleteModalOpen && (
        <DeleteModal
          isOpen={state.isDeleteModalOpen}
          onClose={handelCloseModal}
          onDelete={handelDelete}
          title={t("voucher.delete")}
          warning={t("package.warning")}
          deleteText={t("voucher.delete")}
          cancelText={t("common.cancel2")}
          isSubmitting={state.isSending}
        />
      )}
    </>
  );
}
