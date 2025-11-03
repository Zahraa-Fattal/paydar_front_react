/* eslint-disable no-nested-ternary */
/* eslint-disable complexity */
/* eslint-disable prefer-template */

import BreadCrumb from "@/components/breadcrumb";
import {
  decryptId,
  encryptId,
  formatSalary,
  formatTimeToSHow,
  getTimeSuffix,
  handleBackendErrors,
} from "@/utils/helpers";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PrimaryButton from "@/components/shared/primaryButton";
import DropdownMenu from "@/components/shared/dropdownMenu";
import Card from "@/components/card";
import PaitientFile from "@/components/surgeries/operation-booking-details/patient-file";
import MedicalInfo from "@/components/surgeries/operation-booking-details/medical-info";
import ProcessData from "@/components/surgeries/operation-booking-details/process-data";
import { useHairTransplantQueries } from "@/apis/booking/hair-transplant/query";
import { useState } from "react";
import edit from "@assets/svgs/common/edit-menu.svg";
import deleteIcon from "@assets/svgs/table/trash.svg";
import { showError, showSuccess } from "@/libs/react.toastify";
import CancelModal from "@/components/shared/modals/cancelModal";
import LoadingElement from "@/components/shared/loading";
import LoadingSection from "@/components/loadingSection";
import { apis } from "@/apis/booking/hair-transplant/api";
import useBookingStatus from "@/hooks/useBookingStatus";
import StatusButtonWithMenu from "@/components/statusButtonWithMenu";
import { hasPermissionFunction } from "@/utils/helpers";
import { PERMISSION_GROUP, PERMISSION_ACTION } from "@/constants/constants";
import { Can } from "@/components/shared/can/can";
const HairTransplantDetails = () => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { id: encryptedId } = useParams();
  const id = encryptedId ? decryptId(encryptedId) : null;
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const { data, isLoading, refetch } = useHairTransplantQueries.GetOne({ id });

  const dataToReset = data?.data?.data;
  const patientData = dataToReset?.patient;

  const details = [
    { label: t("complaints.patient-name"), value: patientData?.full_name },
    { label: t("staff.department"), value: t("home.implant") },
    { label: t("booking.service"), value: dataToReset?.service?.name },
    { label: t("surgeries.doctor-technician"), value: dataToReset?.technician?.full_name || "-" },
    { label: t("delayed.date"), value: dataToReset?.date?.split(" ")[0] },
    {
      label: t("delayed.time"),
      value: formatTimeToSHow(dataToReset?.date?.split(" ")[1], i18n),
    },
    { label: t("common.total"), value: formatSalary(Number(dataToReset?.total)) },
  ];

  const extraActions2 = status => {
    const menuItems = [
      {
        label: t("common.edit"),
        icon: <img src={edit} alt="edit" />,
        onClick: () =>
          navigate(`/surgeries/operation-bookings/hair-transplant/${encryptId(dataToReset.id)}`),
        show:
          status !== "done" &&
          status !== "delayed" &&
          status !== "cancel" &&
          hasPermissionFunction({
            group: PERMISSION_GROUP.HairTransplant,
            type: PERMISSION_ACTION.update,
          }),
      },
      {
        label: t("surgeries.cancel_surgearies"),
        icon: <img src={deleteIcon} alt="cancel" />,
        onClick: () => {
          setIsDeleteModalOpen(true);
        },
        show:
          status === "wait" &&
          hasPermissionFunction({
            group: PERMISSION_GROUP.HairTransplant,
            type: PERMISSION_ACTION.change_status,
          }),
      },
    ];
    return (
      <DropdownMenu items={menuItems} position="bottom-left" className="employee-actions-menu" />
    );
  };

  const handleConfirmDCancel = async data => {
    if (!data) {
      showError(t("validation.add-note"));
      return;
    }
    try {
      setIsSending(true);
      const response = await apis.cancel({ id, cancel_reason: data });
      showSuccess(response?.data?.message);
      setIsDeleteModalOpen(false);
      setIsSending(false);
      refetch();
    } catch (error) {
      handleBackendErrors({ error });
      setIsSending(false);
      setIsDeleteModalOpen(false);
    }
  };

  // const handelApprove = async () => {
  //   try {
  //     setIsSending(true);
  //     const response = await apis.approve({ id: dataToReset.id });
  //     showSuccess(response?.data?.message);
  //     refetch();
  //     setIsSending(false);
  //   } catch (error) {
  //     handleBackendErrors({ error: error });
  //     setIsSending(false);
  //   }
  // };

  const handelCloseModal = () => {
    setIsDeleteModalOpen(false);
    refetch();
  };

  const message = t("booking.cancelMessage", {
    name: dataToReset?.patient?.full_name,
    date: dataToReset?.date?.split(" ")[0],
    time: dataToReset?.date?.split(" ")[1] + getTimeSuffix(i18n.language),
  });

  const [isChangeStatus, setIsChangeStatus] = useState(false);

  const handelCHangeStatus = async status => {
    try {
      setIsChangeStatus(true);
      const response = await apis.changeStatus({ id, status: status });
      showSuccess(response?.data?.message);
      setIsChangeStatus(false);
      refetch();
    } catch (error) {
      handleBackendErrors({ error: error });
      setIsChangeStatus(false);
    }
  };
  const clickHandlers = {
    wait: () => {
      handelCHangeStatus("wait");
    },
    cancel: () => handelCHangeStatus("cancel"),
    done: () => handelCHangeStatus("done"),
    delayed: () => handelCHangeStatus("delayed"),
  };
  const { bookingStatus } = useBookingStatus(clickHandlers);

  const filteredData = bookingStatus.filter(item => item.value !== "approve");

  return (
    <div className="py-2 relative">
      <BreadCrumb
        isAdd
        title={t("surgeries.process-details") + " - " + t("home.implant")}
        hideBrimaryButton={
          !hasPermissionFunction({
            group: PERMISSION_GROUP.HairTransplant,
            type: PERMISSION_ACTION.index,
          })
        }
        customSection={
          <>
            <StatusButtonWithMenu
              status={data?.data?.data?.status}
              items={filteredData}
              isSending={isChangeStatus}
              disabled={
                !hasPermissionFunction({
                  group: PERMISSION_GROUP.HairTransplant,
                  type: PERMISSION_ACTION.change_status,
                })
              }
            />
            {(dataToReset?.status === "wait" || dataToReset?.status === "approve") && (
              <div className="flex items-center gap-4">
                <Can
                  group={
                    dataToReset?.status === "approve"
                      ? PERMISSION_GROUP.Bond
                      : PERMISSION_GROUP.HairTransplant
                  }
                  type={
                    dataToReset?.status === "approve"
                      ? PERMISSION_ACTION.create
                      : PERMISSION_ACTION.update
                  }
                >
                  <PrimaryButton
                    text={
                      isSending ? (
                        <LoadingElement size={15} />
                      ) : dataToReset?.status === "approve" ? (
                        t("hair.pay")
                      ) : (
                        t("surgeries.sure_surgearies")
                      )
                    }
                    onClick={() =>
                      dataToReset?.status === "approve"
                        ? navigate("/accounts/vouchers/add", {
                            state: { patient: dataToReset?.patient, total: dataToReset?.total },
                          })
                        : navigate("/surgeries/book-operations", {
                            state: {
                              technician_id: dataToReset.technician,
                              total: dataToReset.total,
                            },
                          })
                    }
                  />
                </Can>
                {extraActions2(dataToReset?.status)}
              </div>
            )}
          </>
        }
      />
      <LoadingSection isLoading={isLoading} containerStyle={"h-full"} />

      <Card>
        {/* Details Section */}
        <ul className="grid lg:grid-cols-7 gap-15 md:grid-col-4 grid-cols-2 w-full">
          {details.map((detail, index) => (
            <li key={index} className="flex gap-4 flex-col text-[0.9rem] py-2">
              <span className="font-normal text-accent">{detail.label}</span>
              <span className="font-normal">{detail.value}</span>
            </li>
          ))}
        </ul>
      </Card>

      <PaitientFile dataToReset={patientData} />
      <MedicalInfo MedicalInfo={{ ...patientData?.medical_information, ...dataToReset }} />
      <ProcessData dataToReset={dataToReset} />

      {isDeleteModalOpen && (
        <CancelModal
          isOpen={isDeleteModalOpen}
          onClose={handelCloseModal}
          onDelete={handleConfirmDCancel}
          title={t("hair.cancel")}
          warning={message}
          deleteText={t("hair.cancel")}
          cancelText={t("common.cancel2")}
          isSubmitting={isSending}
        />
      )}
    </div>
  );
};

export default HairTransplantDetails;
