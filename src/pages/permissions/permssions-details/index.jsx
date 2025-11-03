/* eslint-disable complexity */
import React, { useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useTranslation } from "@hooks/useTranslation";
import { useForm } from "react-hook-form";
import Card from "@/components/card";
import BreadCrumb from "@/components/breadcrumb";
import PrimaryButton from "@/components/shared/primaryButton";
import SecondaryButton from "@/components/shared/secondaryButton";
import { showError, showSuccess } from "@/libs/react.toastify";
import { decryptId, handleBackendErrors, Permissions } from "@/utils/helpers";
import CustomFlexButtons from "@/components/shared/CustomFlexButtons";
import CheckboxField from "@/components/shared/checkbox";
import GroupCheckbox from "@/components/shared/checkbox/GroupCheckbox";
import Input from "@/components/shared/input";
import { useRolesQueries } from "@/apis/roles/query";
import LoadingSection from "@/components/loadingSection";
import useGroupDisplayName from "@/hooks/useGroupedDisplayName";
import useActionLabel from "@/hooks/useActionlabels";
import { apis } from "@/apis/roles/api";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";

const PermissionsDetails = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id: encryptedId } = useParams();
  const location = useLocation();
  const query = new URLSearchParams(location.search);

  const isAdd = location.pathname.endsWith("/add");

  const isShow = query.get("show") === "true";

  const id = encryptedId ? decryptId(encryptedId) : null;
  const isEdit = Boolean(id) && !isShow;
  const { data, isLoading } = useRolesQueries.GetAllPermissions();
  const { data: getOne, isLoading: isLoadingItem } = useRolesQueries.GetOne({ id });

  const permissoins = data?.data;

  const permissionsConfig = {
    ...permissoins,
  };

  const schema = yup.object().shape({
    name: yup.string().required(t("validation.required")),
    permissions: yup.object(),
  });

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      permissions: {},
    },
    resolver: yupResolver(schema),
  });

  const watchedPermissions = watch("permissions");

  const getGroupStatus = (groupName, permissions) => {
    const groupPermissions = permissionsConfig[groupName];
    if (!groupPermissions) {
      return "none";
    }

    const checkedCount = groupPermissions.filter(
      perm => watchedPermissions?.[perm.group]?.[perm.type]
    ).length;

    if (checkedCount === 0) {
      return "none";
    }
    if (checkedCount === groupPermissions.length) {
      return "all";
    }
    return "partial";
  };

  useEffect(() => {
    if (!getOne?.data?.data || (!isEdit && !isShow)) return;

    const response = getOne.data.data; // استخدم getOne مباشرة
    const permissionsObj = {};

    response.permissions.forEach(perm => {
      if (!permissionsObj[perm.group]) {
        permissionsObj[perm.group] = {};
      }
      permissionsObj[perm.group][perm.type] = true;
    });

    reset({
      name: response.name || "",
      permissions: permissionsObj,
    });
  }, [getOne?.data?.data, isEdit, isShow]);

  const toggleGroupPermissions = (groupName, checked) => {
    const groupPermissions = permissionsConfig[groupName];
    groupPermissions.forEach(perm => {
      setValue(`permissions.${perm.group}.${perm.type}`, checked);
    });
  };

  const getGroupDisplayName = useGroupDisplayName();

  const getActionLabel = useActionLabel();

  const onSubmit = async data => {
    try {
      const selectedIds = [];

      Object.entries(permissionsConfig).forEach(([group, perms]) => {
        perms.forEach(perm => {
          if (data.permissions?.[perm.group]?.[perm.type]) {
            selectedIds.push(perm.id);
          }
        });
      });

      if (selectedIds.length === 0) {
        showError(t("validation.permission_requeierd"));
        return;
      }

      const dataToSend = {
        permissions: selectedIds,
        name: data.name,
      };

      if (!isAdd) {
        const response = await apis.update({ payload: dataToSend, id });
        showSuccess(response?.data?.message);
      } else {
        const response = await apis.add({ payload: dataToSend });
        showSuccess(response?.data?.message);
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
    ? t("permissions.add-permission")
    : isShow
    ? t("permissions.view-permission")
    : t("permissions.edit-permission");

  const BUTTONSLIST = [
    {
      show: !isShow,
      component: (
        <PrimaryButton
          text={isAdd ? t("common.add") : t("common.save_changes")}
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

  const toggleAllPermissions = checked => {
    Object.entries(permissionsConfig).forEach(([group, perms]) => {
      perms.forEach(perm => {
        setValue(`permissions.${perm.group}.${perm.type}`, checked);
      });
    });
  };

  const userData = localStorage.getItem("authData");
  const jonsAuth = JSON.parse(userData);

  return (
    <div>
      <BreadCrumb isAdd title={TITLE} link="/branches" />
      <Card otherStyle={"!w-[80%] relative"}>
        <LoadingSection isLoading={isLoading || isLoadingItem} otherStyle={"h-[100vh] !w-[98%]"} />
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="mb-6 w-[50%]">
            <Input
              name="name"
              control={control}
              placeholder={t("permissions.permission-name")}
              error={errors.name?.message}
              disable={isShow}
            />
          </div>

          <div className="mb-4">
            <GroupCheckbox
              checked={Object.keys(permissionsConfig).every(
                group => getGroupStatus(group) === "all"
              )}
              indeterminate={Object.keys(permissionsConfig).some(
                group => getGroupStatus(group) === "partial"
              )}
              onChange={e => toggleAllPermissions(e.target.checked)}
              label={t("permissions.select_all")}
              disabled={isShow}
            />
          </div>

          {Object.entries(permissionsConfig).map(([group, permissions]) => {
            const groupStatus = getGroupStatus(group);
            const isGroupChecked = groupStatus === "all";
            const isGroupIndeterminate = groupStatus === "partial";
            const isMain = jonsAuth?.user?.branch?.is_main;
            if (group === "branch" && !isMain) return;

            return (
              <div key={group} className="grid gap-4">
                <div>
                  <GroupCheckbox
                    checked={isGroupChecked}
                    indeterminate={isGroupIndeterminate}
                    onChange={e => toggleGroupPermissions(group, e.target.checked)}
                    label={getGroupDisplayName(group)}
                    disabled={isShow}
                  />
                </div>

                <div>
                  <div className="flex gap-4">
                    {permissions.map(perm => (
                      <div key={perm.id}>
                        <CheckboxField
                          control={control}
                          name={`permissions.${perm.group}.${perm.type}`}
                          label={getActionLabel(perm.type)}
                          disabled={isShow}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}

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
};

export default PermissionsDetails;
