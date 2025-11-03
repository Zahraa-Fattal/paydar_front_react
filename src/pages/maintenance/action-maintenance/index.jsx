/* eslint-disable no-nested-ternary */
/* eslint-disable complexity */
/* eslint-disable indent */
/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useTranslation } from "@hooks/useTranslation";
import { useForm } from "react-hook-form";
import Input from "@/components/shared/input";
import arrow from "@assets/svgs/hair-care/arrow-down.svg";

import Card from "@/components/card";
import BreadCrumb from "@/components/breadcrumb";
import PrimaryButton from "@/components/shared/primaryButton";
import SecondaryButton from "@/components/shared/secondaryButton";
import { showSuccess } from "@/libs/react.toastify";
import { decryptId, Permissions } from "@/utils/helpers";
import CustomFlexButtons from "@/components/shared/CustomFlexButtons";
import { apis } from "@/apis/maintenance/api";
import { handleBackendErrors } from "@/utils/helpers";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMaintenanceQueries } from "@/apis/maintenance/query";
import { number } from "framer-motion";
import useMaintenanceStatus from "@/hooks/useMaintenenceStatue";
import StatusButtonWithMenu from "@/components/statusMainteneceWithMenu";
export default function ActionMaintenance() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const [isChangeStatus, setIsChangeStatus] = useState(false);

  // حالة إضافة
  const isAdd = location.pathname.endsWith("/add");

  // حالة عرض
  const isShow = query.get("show") === "true";

  // حالة تعديل
  // const id = encryptedId ? decryptId(encryptedId) : null;
  const isEdit = Boolean(id) && !isShow;
  const { data: responseData, refetch } = useMaintenanceQueries.GetOne({ id });
  const schema = yup.object().shape({
    type: yup.string().required(t("validation.required")),
    item: yup.string().required(t("validation.required")),
    cost: yup.string().required(t("validation.required")),
    no: yup.string().required(t("validation.required")),
  });
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    register,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      type: "",
      item: "",
      cost: "",
      no: "",
      description: "",
    },
  });

  // دالة توليد بيانات عشوائية
  useEffect(() => {
    if (isEdit && responseData?.data) {
      const maintenanceData = responseData.data?.data;

      reset({
        type: maintenanceData.type || "",
        item: maintenanceData.item || "",
        cost: maintenanceData.cost || "",
        no: maintenanceData.no || "",
        description: maintenanceData.description || "",
      });
    }
  }, [isEdit, responseData, reset, id]);

  const onSubmit = async formData => {
    try {
      const payload = {
        ...formData,
      };
      if (!isAdd) {
        const response = await apis.update({ id, payload });
        showSuccess(response?.data.message);
      } else {
        const response = await apis.add({ payload });
        showSuccess(response?.data.message);
      }
      navigate(-1);
    } catch (error) {
      handleBackendErrors({ error, setError });
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  const TITLE = isAdd
    ? t("maintenance.add")
    : isShow
    ? t("maintenance.show")
    : t("maintenance.edit");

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
    waiting: () => {
      handelCHangeStatus("waiting");
    },
    in_progress: () => handelCHangeStatus("in_progress"),
    done: () => handelCHangeStatus("done"),
  };

  const { complaintStatus } = useMaintenanceStatus(clickHandlers);
  const BUTTONSLIST = [
    {
      show: !isShow,
      component: (
        <PrimaryButton
          text={!isAdd ? t("complaints.save2") : t("common.add")}
          type="submit"
          isSubmitting={isSubmitting}
        />
      ),
    },
    {
      show: true,
      component: <SecondaryButton text={t("common.cancel2")} onClick={handleCancel} />,
    },
  ];
  const breadCrumbProps = isAdd
    ? {
        isAdd: true,
        title: TITLE,
        link: "/maintenance",
      }
    : isEdit
    ? {
        isAdd: true,
        title: TITLE,
        link: "/maintenance",
        isStatue: true,
        customStatus: !isAdd && (
          <StatusButtonWithMenu
            status={responseData?.data.data.status}
            items={complaintStatus}
            isSending={isChangeStatus}
          />
        ),
      }
    : {
        title: TITLE,
        link: "/maintenance",
      };
  return (
    <div>
      <BreadCrumb {...breadCrumbProps} />
      <Card otherStyle={"!w-[80%]"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              name="type"
              control={control}
              placeholder={t("maintenance.type")}
              error={errors.type?.message}
              disabled={isShow}
            />
            <Input
              name="item"
              control={control}
              placeholder={t("maintenance.item")}
              error={errors.item?.message}
              disabled={isShow}
            />
            <Input
              name="cost"
              control={control}
              placeholder={t("maintenance.costs")}
              error={errors.cost?.message}
              disabled={isShow}
              isNumberWithCommas
            />
            <Input
              name="no"
              control={control}
              placeholder={t("maintenance.contact")}
              error={errors.no?.message}
              disabled={isShow}
            />
          </div>

          <Input
            name="description"
            control={control}
            placeholder={t("maintenance.problem")}
            error={errors.description?.message}
            disabled={isShow}
          />

          <CustomFlexButtons
            gap="gap-4"
            justify="justify-start"
            reverse={false}
            buttons={BUTTONSLIST}
          />
        </form>
      </Card>
    </div>
  );
}
