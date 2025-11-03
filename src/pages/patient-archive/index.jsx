import React, { useMemo, useReducer } from "react";
import { Table } from "@/components/table";
import BreadCrumb from "@/components/breadcrumb";
import { useTranslation } from "react-i18next";
import { patientActions, initialValues, patientReducer } from "@/reducers/patient-archive";
import { useNavigate } from "react-router-dom";
import {
  encryptId,
  formatDate,
  handleBackendErrors,
  hasPermissionFunction,
  Permissions,
  truncateText,
} from "@/utils/helpers";
import show from "@assets/svgs/common/eye-menu.svg";
import deleteIcon from "@assets/svgs/table/trash.svg";
import DropdownMenu from "@/components/shared/dropdownMenu";
import edit from "@assets/svgs/common/edit-menu.svg";
import DeleteModal from "@/components/shared/modals/deleteModal";
import { usePatientsQueries } from "@/apis/patients/query";
import Input from "@/components/shared/input";
import { useForm } from "react-hook-form";
import { branchesActions } from "@/reducers/branches";
import { apis } from "@/apis/patients/api";
import { showSuccess } from "@/libs/react.toastify";
import { PERMISSION_ACTION, PERMISSION_GROUP } from "@/constants/constants";
import { Can } from "@/components/shared/can/can";
import useCities from "@/hooks/useCities";
import SelectField from "@/components/shared/select";

export default function PatientArchive() {
  const { t, i18n } = useTranslation();
  const [state, dispatch] = useReducer(patientReducer, initialValues);
  const navigate = useNavigate();
  const { control, watch, reset } = useForm({ defaultValues: { salary: null, city_id: null } });
  const { isLoadingStates, items } = useCities({});
  const { data, isLoading, refetch } = usePatientsQueries.GetAll({
    page: state.pageIndex,
    per_page: state.pageSize,
    search: state.searchValue,
    city_id: watch("city_id"),
  });

  const genderOptions = [
    { value: "male", label: "ذكر" },
    { value: "female", label: "أنثى" },
  ];

  const rowData = useMemo(
    () =>
      data?.data?.map((item, index) => ({
        id: item.id,
        id_show: index + 1 + (state.pageIndex - 1) * state.pageSize,
        name: truncateText({ text: item.full_name, maxLength: 20 }),
        city: truncateText({ text: item?.city?.name, maxLength: 20 }),
        country: truncateText({ text: item?.state?.name, maxLength: 20 }),
        region: truncateText({ text: item.address, maxLength: 20 }) || "-",
        phone: item?.second_phone_number || "-",
        number: item?.first_phone_number || "-",
        gender: genderOptions?.find(_item => _item?.value.includes(item?.gender))?.label,
        birthday: formatDate(item.birth_date, "date") || "-",
        first_phone_number_country_code: item?.first_phone_number_country_code,
        second_phone_number_country_code: item?.second_phone_number_country_code,
      })) || [],
    [data?.data]
  );

  // ✅ Handlers
  const handlePageSizeChange = newPageSize => {
    dispatch({ type: patientActions.pageSize, payload: newPageSize });
  };

  const handlePreviousPage = () => {
    dispatch({ type: patientActions.pageIndex, payload: Math.max(0, state.pageIndex - 1) });
  };

  const handleNextPage = () => {
    dispatch({ type: patientActions.pageIndex, payload: state.pageIndex + 1 });
  };

  const handleGotoPage = page => {
    dispatch({ type: patientActions.pageIndex, payload: page });
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: "id_show",
        header: "#",
        enableColumnFilter: true,
      },
      {
        accessorKey: "name",
        header: t("booking.patient"),
        enableColumnFilter: true,
      },
      {
        accessorKey: "number",
        header: t("complaints.phone1"),
        enableColumnFilter: true,
        cell: item => {
          const value = item.getValue();
          const rowData = item.row.original;
          return (
            <div>
              <p
                style={{
                  unicodeBidi: "plaintext",
                  textAlign: i18n.language === "en" ? "left" : "right",
                }}
              >
                +{rowData.first_phone_number_country_code}
                {value}
              </p>
            </div>
          );
        },
      },
      {
        accessorKey: "phone",
        header: t("complaints.phone2"),
        enableColumnFilter: true,
        cell: item => {
          const value = item.getValue();
          const rowData = item.row.original;
          return (
            <div>
              <p
                style={{
                  unicodeBidi: "plaintext",
                  textAlign: i18n.language === "en" ? "left" : "right",
                }}
              >
                +{rowData.second_phone_number_country_code}
                {value}
              </p>
            </div>
          );
        },
      },
      {
        accessorKey: "birthday",
        header: t("delayed.birthday"),
        enableColumnFilter: true,
      },
      {
        accessorKey: "gender",
        header: t("delayed.gender"),
        enableColumnFilter: true,
      },
      {
        accessorKey: "city",
        header: t("delayed.country"),
        enableColumnFilter: true,
      },
      {
        accessorKey: "country",
        header: t("users.city"),
        enableColumnFilter: true,
      },
      {
        accessorKey: "region",
        header: t("delayed.area"),
        enableColumnFilter: true,
      },
    ],
    []
  );

  const handleShow = row => navigate(`/patient-details/${encryptId(row.id)}`);

  const handleDelete = row => {
    dispatch({ type: patientActions.openDeleteModal, payload: row });
    dispatch({ type: patientActions.selectedId, payload: row.id });
  };
  const handleEdit = row => navigate(`/patient/${encryptId(row.id)}`);

  const extraActions = row => {
    const menuItems = [
      {
        label: t("common.display"), // النص هنا
        icon: <img src={show} alt="show" />, // أيقونة فقط
        onClick: () => handleShow(row),
        show: hasPermissionFunction({
          group: PERMISSION_GROUP.Patient,
          type: PERMISSION_ACTION.index,
        }),
      },
      {
        label: t("common.edit"),
        icon: <img src={edit} alt="edit" />,
        onClick: () => handleEdit(row),
        show: hasPermissionFunction({
          group: PERMISSION_GROUP.Patient,
          type: PERMISSION_ACTION.update,
        }),
      },
      {
        label: t("patient.delete"),
        icon: <img src={deleteIcon} alt="delete" />,
        onClick: () => handleDelete(row),
        show: hasPermissionFunction({
          group: PERMISSION_GROUP.Patient,
          type: PERMISSION_ACTION.delete,
        }),
      },
    ];
    return (
      <DropdownMenu items={menuItems} position="bottom-left" className="employee-actions-menu" />
    );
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
      dispatch({ type: branchesActions.isSending, payload: false });
    }
  };

  const handelCloseModal = () => {
    dispatch({ type: branchesActions.selectedId, payload: 0 });
    dispatch({ type: branchesActions.closeDeleteModal });
    dispatch({ type: branchesActions.isSending, payload: false });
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
            name="city_id"
            control={control}
            options={items}
            placeholder={t("users.city")}
            loading={isLoadingStates}
          />
        </div>
      ),
    },
    // {
    //   id: 2,
    //   component: (
    //     <div className="w-[300px]">
    //       <SelectField
    //         name="city_id"
    //         control={control}
    //         options={items}
    //         placeholder={t("users.city")}
    //         loading={isLoadingStates}
    //       />
    //     </div>
    //   ),
    // },
  ];

  return (
    <>
      <div>
        {/* <Can group={PERMISSION_GROUP.Patient} type={PERMISSION_ACTION.create}> */}
        <BreadCrumb
          title={t("patient.name")}
          link={"/patient"}
          onClick={() => navigate("/patient/add")}
          sticky={true}
          stickyTop="70px"
          buttonText={t("patient.register")}
          hideBrimaryButton={
            !hasPermissionFunction({
              group: PERMISSION_GROUP.Patient,
              type: PERMISSION_ACTION.create,
            })
          }
        />

        <Table
          data={rowData || []}
          columns={columns}
          pageSize={state.pageSize}
          pageIndex={state.pageIndex}
          totalPages={data?.meta?.last_page}
          onPageSizeChange={handlePageSizeChange}
          onPreviousPage={handlePreviousPage}
          onNextPage={handleNextPage}
          onGotoPage={handleGotoPage}
          onShow={handleShow}
          onEdit={handleEdit}
          permissionGroup={PERMISSION_GROUP.Patient}
          hasSearch={true}
          searchValue={state.searchValue}
          onDelete={handleDelete}
          onSearchChange={val => dispatch({ type: patientActions.searchValue, payload: val })}
          searchPlaceholder={t("common.searchPlaceholder")}
          hasColumnFilters={false}
          isLoading={isLoading}
          onResetFilters={onResetFilter}
          filterElements={filterItems}
          useFullHeight={true}
          hasStickyBreadcrumb={true}
          extraActions={extraActions}
        />
      </div>
      {state.isDeleteModalOpen && (
        <DeleteModal
          isOpen={state.isDeleteModalOpen}
          onClose={handelCloseModal}
          onDelete={handelDelete}
          title={t("patient.delete")}
          warning={t("package.warning")}
          deleteText={t("patient.delete")}
          cancelText={t("common.cancel2")}
          isSubmitting={state.isSending}
        />
      )}
    </>
  );
}
