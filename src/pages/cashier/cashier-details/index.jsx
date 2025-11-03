/* eslint-disable comma-dangle */
/* eslint-disable curly */
import React, { useEffect, useMemo, useReducer } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useTranslation } from "@hooks/useTranslation";
import { branchesActions, initialValues, branchesReducer } from "@/reducers/branches";
import PrimaryButton from "@/components/shared/primaryButton";
import { Table } from "@/components/table";
import Card from "@/components/card";
import BreadCrumb from "@/components/breadcrumb";
import { showSuccess } from "@/libs/react.toastify";
import { handleBackendErrors } from "@/utils/helpers";
import { Can } from "@/components/shared/can/can";
import { PERMISSION_ACTION, PERMISSION_GROUP } from "@/constants/constants";
import edit from "@assets/svgs/common/edit-menu.svg";
import show from "@assets/svgs/common/eye-menu.svg";
import deleteIcon from "@assets/svgs/table/trash.svg";
import DropdownMenu from "@/components/shared/dropdownMenu";
import { decryptId } from "@/utils/helpers";
import CustomFlexButtons from "@/components/shared/CustomFlexButtons";
import { Permissions } from "@/utils/helpers";
import { useCashierQueries } from "@/apis/cashier/query";
import { useBondsQueries } from "@/apis/bonds/query";
import { formatDateOrTime, hasPermissionFunction } from "@/utils/helpers";
import { apis } from "@/apis/bonds/api";
import DeleteModal from "@/components/shared/modals/deleteModal";

export default function CashierDetails() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(branchesReducer, initialValues);
  const { id } = useParams();

  const { data, isLoading, refetch } = useBondsQueries.GetAll({
    cashier_id: { value: id },
    type: "",
    // date_from: "",
    // date_to: "",
    page: state.pageIndex,
    per_page: state.pageSize,
    search: state.searchValue,
  });

  const { data: holidayData } = useCashierQueries.GetOne({ id });
  const rowData = useMemo(
    () =>
      data?.data?.map((item, index) => ({
        id: item.id,
        id_show: index + 1 + (state.pageIndex - 1) * state.pageSize,
        no: item.no || "-",
        account: item.cashier?.name || "-",
        total: item.total || "-",
        date: formatDateOrTime({ input: item.created_at, type: "date" }),
        status: item.notes || "-",
        notes: item.description || "-",
        related_to_bill: item.related_to_bill,
      })) || [],
    // eslint-disable-next-line comma-dangle
    [data?.data]
  );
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
        accessorKey: "id",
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
  const handleEdit = row => navigate(`/accounts/vouchers/${row.id}`);
  const handleShow = row => navigate(`/accounts/vouchers/${row.id}?show=true`);

  const handleDelete = row => {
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
      dispatch({ type: branchesActions.isSending, payload: true });
    } catch (error) {
      handleBackendErrors({ error });
      dispatch({ type: branchesActions.isSending, payload: true });
    }
  };

  const handelCloseModal = () => {
    dispatch({ type: branchesActions.selectedId, payload: 0 });
    dispatch({ type: branchesActions.closeDeleteModal });
    dispatch({ type: branchesActions.openDeleteModal, payload: false });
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

  const warehouseInfoData = useMemo(() => {
    if (!holidayData?.data) return [];

    return [
      {
        label: t("cashier.name"),
        value: holidayData.data.name || " ",
      },
      {
        label: t("cashier.initial"),
        value: holidayData.data.initial_balance || " ",
      },
      {
        label: t("voucher.total"),
        value: holidayData.data.total || " ",
      },
      {
        label: t("voucher.bonds"),
        value: holidayData.data.bonds_count || " ",
      },
    ];
  }, [holidayData, t]);
  return (
    <div>
      <BreadCrumb
        title={t("cashier.show")}
        link={"/cashier"}
        // buttonText={t("hair.add")}
        // onClick={() => navigate("/warehouse/items/add")}
        sticky={true}
        stickyTop="70px"
        isAdd
        // customSection={
        //   <PrimaryButton
        //     text={t("voucher.add")}
        //     onClick={() =>
        //       navigate(
        //         `/accounts/vouchers/add?cashier_id=${id}&cashier_name=${encodeURIComponent(
        //           holidayData.data.data.name || " "
        //         )}`
        //       )
        //     }
        //   />
        // }
      />
      <Card otherStyle={"mb-8 !py-6"}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:w-[50%]">
          {warehouseInfoData.map((item, index) => (
            <div key={index} className="flex flex-col gap-4">
              <p className="font-main text-accent text-[0.75rem]">{item.label}</p>
              <p className="font-main text-[#3333333] text-[0.85rem]">{item.value}</p>
            </div>
          ))}
        </div>
      </Card>
      <p className="font-main text-[1.25rem] py-6 text-primary">{t("sidebar.vouchers")}</p>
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
        isLoading={false}
        useFullHeight={true}
        hasStickyBreadcrumb={true}
        extraActions={extraActions}
        hideFilter
      />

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
    </div>
  );
}
