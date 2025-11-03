/* eslint-disable max-lines */
/* eslint-disable indent */
/* eslint-disable complexity */
/* eslint-disable curly */
/* eslint-disable comma-dangle */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useMemo, useReducer, useState } from "react";
import BreadCrumb from "@/components/breadcrumb";
import PrimaryButton from "@/components/shared/primaryButton";
import DropdownMenu from "@/components/shared/dropdownMenu";
import Card from "@/components/card";
import { Table } from "@/components/table";
import { branchesActions, initialValues, branchesReducer } from "@/reducers/branches";
import { Permissions } from "@/utils/helpers";
import { useTranslation } from "react-i18next";
import BorderedButton from "@/components/shared/borderedButton";
import { useParams, useNavigate } from "react-router-dom";
import deleteIcon from "@assets/svgs/table/trash.svg";
import lock from "@assets/svgs/common/lock.svg";
import { useEmployeeQueries } from "@/apis/employee/query";
import { useRewardsQueries } from "@/apis/rewards/query";
import { useDeductionQueries } from "@/apis/deduction/query";
import { truncateText, formatDateOrTime, hasPermissionFunction } from "@/utils/helpers";
import LoadingElement from "@/components/shared/loading";
import DeleteModal from "@/components/shared/modals/deleteModal";
import { apis } from "@/apis/employee/api";
import { handleBackendErrors } from "@/utils/helpers";
import { showSuccess } from "@/libs/react.toastify";
import PasswordModal from "@/components/shared/modals/passwordModal";
import { Can } from "@/components/shared/can/can";
import { PERMISSION_ACTION, PERMISSION_GROUP } from "@/constants/constants";
import { apis as apisDeduction } from "@/apis/deduction/api";
import edit from "@assets/svgs/common/edit-menu.svg";
import show from "@assets/svgs/common/eye-menu.svg";
import { apis as apisRewards } from "@/apis/rewards/api";
export default function EmployeeShow() {
  const [state, dispatch] = useReducer(branchesReducer, initialValues);
  const { t } = useTranslation();
  const { id } = useParams();
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
  const [deleteModalState, setDeleteModalState] = useState({
    isOpen: false,
    type: null,
    selectedId: null,
    isSending: false,
  });
  const navigate = useNavigate();
  const { data: oneData, isLoading: isLoadingData } = useEmployeeQueries.GetOne({ id });

  const {
    data: rewardData,
    isLoadingReward,
    refetch: refetchBonus,
  } = useRewardsQueries.GetByUser({
    id,
    per_page: state.pageSize,
    page: state.pageIndex,
    search: state.searchValue,
  });
  const {
    data: deductionData,
    isLoading,
    refetch: refetchDeduction,
  } = useDeductionQueries.GetByUser({
    id,
    per_page: state.pageSize,
    page: state.pageIndex,
    search: state.searchValue,
  });
  const rowData = useMemo(
    () =>
      Array.isArray(rewardData?.data?.data)
        ? rewardData.data.data.map((item, index) => ({
            id: item.id,
            id_show: index + 1 + (state.pageIndex - 1) * state.pageSize,

            //  name: truncateText({ text: item.user?.full_name || "", maxLengthPercent: 0.9 }),
            price: item.value,
            date: formatDateOrTime({ input: item.date, type: "date" }),
            reason: truncateText({ text: item.notes || "", maxLength: 5 }),
          }))
        : [],
    [rewardData?.data?.data]
  );

  const rowData1 = useMemo(
    () =>
      Array.isArray(deductionData?.data?.data)
        ? deductionData.data.data.map((item, index) => ({
            id: item.id,
            id_show: index + 1 + (state.pageIndex - 1) * state.pageSize,

            // name: truncateText({ text: item.user?.full_name || "", maxLengthPercent: 0.9 }),
            price: item.value,
            date: formatDateOrTime({ input: item.date, type: "date" }),
            reason: truncateText({ text: item.notes || "", maxLength: 5 }),
          }))
        : [],
    [deductionData?.data?.data]
  );

  const rowData3 = useMemo(
    () =>
      oneData?.data?.attachments?.map(item => ({
        id: item.id,
        name: item.name,
        url: item.url,
        date: item.created_at,
      })) || [],
    [oneData?.data]
  );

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

  const columns2 = useMemo(
    () => [
      {
        accessorKey: "id",
        header: "#",
        enableColumnFilter: true,
      },

      {
        accessorKey: "name",
        header: t("employee.file"),
        enableColumnFilter: true,
      },
      {
        accessorKey: "date",
        header: t("booking.date-time"),
        enableColumnFilter: true,
        cell: ({ row }) => {
          const datePart = row.original?.date?.split("T")[0];
          const timePart = row.original?.date?.split("T")[1];
          const timeOnly = timePart.split(".")[0];

          return (
            <div className="flex flex-col">
              <span>{datePart}</span>
              <span className="text-accent">{timeOnly}</span>
            </div>
          );
        },
      },
    ],
    []
  );
  const columns = useMemo(
    () => [
      {
        accessorKey: "id_show",
        header: "#",
        enableColumnFilter: true,
      },

      // {
      //   accessorKey: "name",
      //   header: t("employee.name"),
      //   enableColumnFilter: true,
      // },
      {
        accessorKey: "date",
        header: t("delayed.date"),
        enableColumnFilter: true,
      },
      {
        accessorKey: "price",
        header: t("employee.reward-value"),
        enableColumnFilter: true,
      },
      {
        accessorKey: "reason",
        header: t("common.reason"),
        enableColumnFilter: true,
      },
    ],
    []
  );
  const columns3 = useMemo(
    () => [
      {
        accessorKey: "id_show",
        header: "#",
        enableColumnFilter: true,
      },

      // {
      //   accessorKey: "name",
      //   header: t("employee.name"),
      //   enableColumnFilter: true,
      // },
      {
        accessorKey: "date",
        header: t("delayed.date"),
        enableColumnFilter: true,
      },
      {
        accessorKey: "price",
        header: t("employee.deduction-value"),
        enableColumnFilter: true,
      },
      {
        accessorKey: "reason",
        header: t("common.reason"),
        enableColumnFilter: true,
      },
    ],
    []
  );
  const salaryType = [
    {
      label: t("employee.monthly"),
      value: "monthly",
    },
    {
      label: t("employee.percentage"),
      value: "percentage",
    },
  ];
  const handleShow = row => window.open(row.url, "_blank");
  const employeeDetails = useMemo(() => {
    if (!oneData?.data) return [];

    return [
      { label: t("common.name"), value: oneData?.data.full_name || "-" },
      { label: t("common.phone-number"), value: oneData?.data.phone_number || "-" },
      {
        label: t("booking.department"),
        value: oneData?.data.department?.name || "-",
      },
      {
        label: t("staff.job-title"),
        value: oneData?.data.job_title?.name || "-",
      },
      { label: t("common.address"), value: oneData?.data.address || "-" },
    ];
  }, [oneData, t]);
  const employeeDetails2 = useMemo(() => {
    if (!oneData?.data) return [];

    return [
      {
        label: t("staff.salary_type"),
        value:
          salaryType.find(item => item.value === oneData?.data.salary_type)?.label ||
          oneData?.data.salary_type ||
          "-",
      },
      {
        label: t("staff.salary_value"),
        value: oneData?.data.salary?.value ? `${oneData?.data.salary.value} ` : "0",
      },
      {
        label: t("staff.hire-date"),
        value: oneData?.data.appointment_date
          ? new Date(oneData?.data.appointment_date).toLocaleDateString()
          : "-",
      },
      {
        label: t("staff.start-date"),
        value: oneData?.data.start_date
          ? new Date(oneData?.data.start_date).toLocaleDateString()
          : "-",
      },
      { label: t("common.user"), value: oneData?.data.username || "-" },
      {
        label: t("permissions.permission"),
        value: oneData?.data.role?.name || "-",
      },
    ];
  }, [oneData, t]);
  const handleDelete = row => {
    setDeleteModalState({
      isOpen: true,
      type: "employee",
      selectedId: id,
      isSending: false,
    });
  };

  const handleEdit1 = row => navigate(`/staff/deduction/${row.id}`);
  const handleShow1 = row => navigate(`/staff/deduction/${row.id}?show=true`);
  const handleDelete1 = row => {
    setDeleteModalState({
      isOpen: true,
      type: "deduction",
      selectedId: row.id,
      isSending: false,
    });
  };

  const extraActions1 = row => {
    const menuItems = [
      {
        label: t("common.display"),
        icon: <img src={show} alt="show" />,
        onClick: () => handleShow1(row),
        show: hasPermissionFunction({
          group: PERMISSION_GROUP.Punishment,
          type: PERMISSION_ACTION.index,
        }),
      },
      {
        label: t("common.edit"),
        icon: <img src={edit} alt="edit" />,
        onClick: () => handleEdit1(row),
        show: hasPermissionFunction({
          group: PERMISSION_GROUP.Punishment,
          type: PERMISSION_ACTION.update,
        }),
      },
      {
        label: t("common.delete"),
        icon: <img src={deleteIcon} alt="delete" />,
        onClick: () => handleDelete1(row),
        show: hasPermissionFunction({
          group: PERMISSION_GROUP.Punishment,
          type: PERMISSION_ACTION.delete,
        }),
      },
    ];
    return (
      <DropdownMenu items={menuItems} position="bottom-left" className="employee-actions-menu" />
    );
  };
  const handleEdit2 = row => navigate(`/staff/bonus/${row.id}`);
  const handleShow2 = row => navigate(`/staff/bonus/${row.id}?show=true`);
  const handleDelete2 = row => {
    setDeleteModalState({
      isOpen: true,
      type: "reward",
      selectedId: row.id,
      isSending: false,
    });
  };

  const handleConfirmDelete = async () => {
    try {
      setDeleteModalState(prev => ({ ...prev, isSending: true }));

      let response;

      switch (deleteModalState.type) {
        case "employee":
          response = await apis.deleteApi({ id: deleteModalState.selectedId });
          showSuccess(response?.data?.message);
          navigate(-1);
          break;

        case "reward":
          response = await apisRewards.deleteApi({ id: deleteModalState.selectedId });
          showSuccess(response?.data?.message);
          refetchBonus();
          break;

        case "deduction":
          response = await apisDeduction.deleteApi({ id: deleteModalState.selectedId });
          showSuccess(response?.data?.message);
          refetchDeduction();
          break;

        default:
          break;
      }

      // Close modal
      setDeleteModalState({
        isOpen: false,
        type: null,
        selectedId: null,
        isSending: false,
      });
    } catch (error) {
      handleBackendErrors({ error });
      setDeleteModalState(prev => ({ ...prev, isSending: false }));
    }
  };

  const handleCloseModal = () => {
    setDeleteModalState({
      isOpen: false,
      type: null,
      selectedId: null,
      isSending: false,
    });
  };

  const extraActions2 = row => {
    const menuItems = [
      {
        label: t("common.display"),
        icon: <img src={show} alt="show" />,
        onClick: () => handleShow2(row),
        show: hasPermissionFunction({
          group: PERMISSION_GROUP.Reward,
          type: PERMISSION_ACTION.index,
        }),
      },
      {
        label: t("common.edit"),
        icon: <img src={edit} alt="edit" />,
        onClick: () => handleEdit2(row),
        show: hasPermissionFunction({
          group: PERMISSION_GROUP.Reward,
          type: PERMISSION_ACTION.update,
        }),
      },
      {
        label: t("common.delete"),
        icon: <img src={deleteIcon} alt="delete" />,
        onClick: () => handleDelete2(row),
        show: hasPermissionFunction({
          group: PERMISSION_GROUP.Reward,
          type: PERMISSION_ACTION.delete,
        }),
      },
    ];
    return (
      <DropdownMenu items={menuItems} position="bottom-left" className="employee-actions-menu" />
    );
  };
  return (
    <div>
      {" "}
      <BreadCrumb
        isAdd
        title={t("employee.details")}
        link="/employee"
        hideBrimaryButton={
          !hasPermissionFunction({
            group: PERMISSION_GROUP.Employee,
            type: PERMISSION_ACTION.update,
          })
        }
        customSection={
          <div className="flex items-center gap-4">
            <Can group={PERMISSION_GROUP.Employee} type={PERMISSION_ACTION.update}>
              <PrimaryButton
                text={t("employee.update")}
                otherStyle={"!px-10 !py-3"}
                onClick={() => navigate(`/staff/employee/${id}`)}
              />
            </Can>

            <DropdownMenu
              items={[
                {
                  label: t("employee.password"),
                  icon: <img src={lock} alt="password" />,
                  onClick: () => setIsChangePasswordModalOpen(true),
                },
                {
                  label: t("employee.delete"),
                  icon: <img src={deleteIcon} alt="delete" />,
                  onClick: () => handleDelete(id),
                  show: hasPermissionFunction({
                    group: PERMISSION_GROUP.Employee,
                    type: PERMISSION_ACTION.delete,
                  }),
                },
              ]}
            />
          </div>
        }
      />
      {isLoadingData ? (
        <div className="flex justify-center items-center">
          <LoadingElement color="#29b4c3" />
        </div>
      ) : (
        <Card otherStyle={"mb-8 !py-6"}>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-18 md:w-[80%] mb-8">
            {employeeDetails.map((item, idx) => (
              <div key={idx} className="flex flex-col gap-12">
                <p className="font-main text-accent text-[0.75rem]">{item.label}</p>
                <p className="font-main text-[#333333] text-[0.85rem]">{item.value}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-6 gap-24 md:w-[80%]">
            {employeeDetails2.map((item, idx) => (
              <div key={idx} className="flex flex-col gap-12">
                <p className="font-main text-accent text-[0.75rem]">{item.label}</p>
                <p className="font-main text-[#333333] text-[0.85rem]">{item.value}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
      <p className="text-primary font-main text-[1rem] mb-4">{t("employee.attachment")}</p>
      <Table
        data={rowData3 || []}
        columns={columns2}
        pageSize={state.pageSize}
        pageIndex={state.pageIndex}
        totalPages={oneData?.meta?.last_page}
        onPageSizeChange={handlePageSizeChange}
        onPreviousPage={handlePreviousPage}
        onNextPage={handleNextPage}
        onGotoPage={handleGotoPage}
        permissionGroup={Permissions.EMPLOYEES}
        hasSearch={true}
        onShow={handleShow}
        // onFile={handleFile}
        searchValue={state.searchValue}
        onSearchChange={val => dispatch({ type: branchesActions.searchValue, payload: val })}
        searchPlaceholder={t("common.searchPlaceholder")}
        hasColumnFilters={false}
        isLoading={false}
        useFullHeight={true}
        hasStickyBreadcrumb={true}
        hideFilter
      />
      <div className="flex justify-between items-center">
        <p className="font-main text-[1.25rem] py-6 text-primary">{t("employee.register")}</p>
        <Can group={PERMISSION_GROUP.Reward} type={PERMISSION_ACTION.create}>
          <BorderedButton
            text={t("employee.add-reward")}
            border={"border border-primary"}
            textColor={"text-primary"}
            onClick={() =>
              navigate(
                `/staff/bonus/add?employee_id=${id}&employee_name=${encodeURIComponent(
                  oneData?.data?.full_name || ""
                )}`
              )
            }
          />
        </Can>
      </div>
      <Table
        data={rowData}
        columns={columns}
        pageSize={state.pageSize}
        pageIndex={state.pageIndex}
        totalPages={rewardData?.meta?.last_page}
        onPageSizeChange={handlePageSizeChange}
        onPreviousPage={handlePreviousPage}
        onNextPage={handleNextPage}
        onGotoPage={handleGotoPage}
        permissionGroup={Permissions.EMPLOYEES}
        hasSearch={true}
        searchValue={state.searchValue}
        onSearchChange={val => dispatch({ type: branchesActions.searchValue, payload: val })}
        searchPlaceholder={t("common.searchPlaceholder")}
        hasColumnFilters={false}
        isLoading={isLoadingReward}
        useFullHeight={true}
        hasStickyBreadcrumb={true}
        hideFilter
        customHeight="min-h-[300px] h-full"
        extraActions={extraActions2}
        onShow={handleShow2}
        onEdit={handleEdit2}
      />
      <div className="flex justify-between items-center">
        <p className="font-main text-[1.25rem] py-6 text-primary">{t("employee.deduction")}</p>
        <Can group={PERMISSION_GROUP.Punishment} type={PERMISSION_ACTION.create}>
          <BorderedButton
            text={t("employee.add-deduction")}
            border={"border border-primary"}
            textColor={"text-primary"}
            onClick={() =>
              navigate(
                `/staff/deduction/add?employee_id=${id}&employee_name=${encodeURIComponent(
                  oneData?.data?.full_name || ""
                )}`
              )
            }
          />
        </Can>
      </div>
      <Table
        data={rowData1}
        columns={columns3}
        pageSize={state.pageSize}
        pageIndex={state.pageIndex}
        totalPages={deductionData?.meta?.last_page}
        onPageSizeChange={handlePageSizeChange}
        onPreviousPage={handlePreviousPage}
        onNextPage={handleNextPage}
        onGotoPage={handleGotoPage}
        hasSearch={true}
        searchValue={state.searchValue}
        onSearchChange={val => dispatch({ type: branchesActions.searchValue, payload: val })}
        searchPlaceholder={t("common.searchPlaceholder")}
        hasColumnFilters={false}
        isLoading={isLoading}
        useFullHeight={true}
        hasStickyBreadcrumb={true}
        hideFilter
        customHeight="min-h-[300px] h-full"
        extraActions={extraActions1}
        permissionGroup={Permissions.EMPLOYEES}
        onShow={handleShow1}
        onEdit={handleEdit1}
      />
      {deleteModalState.isOpen && (
        <DeleteModal
          isOpen={deleteModalState.isOpen}
          onClose={handleCloseModal}
          onDelete={handleConfirmDelete}
          title={t("common.delete")}
          warning={t("delayed.warning")}
          deleteText={t("common.delete")}
          cancelText={t("common.cancel2")}
          isSubmitting={deleteModalState.isSending}
        />
      )}
      {isChangePasswordModalOpen && (
        <PasswordModal
          isOpen={isChangePasswordModalOpen}
          onClose={() => setIsChangePasswordModalOpen(false)}
          userId={id}
        />
      )}
    </div>
  );
}
