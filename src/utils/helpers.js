import { showError, showSuccess } from "@libs/react.toastify";

/* eslint-disable curly */
export const getWindowDimensions = () => {
  const { innerWidth: width, innerHeight: height } = window;
  return {
    width,
    height,
  };
};

export function formatDate(value, format = "DD/MM/YYYY") {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (isNaN(date.getTime())) {
    return "-";
  }

  // replace all "-" with "/"
  const replaceDashWithSlash = str => str.replace(/-/g, "/");

  if (format === "MM/DD/YYYY") {
    return new Intl.DateTimeFormat("en-US").format(date);
  }
  if (format === "DD/MM/YYYY") {
    return new Intl.DateTimeFormat("en-GB").format(date);
  }
  if (format === "YYYY/MM/DD") {
    return replaceDashWithSlash(date.toISOString().slice(0, 10));
  }
  // Fallback: use locale string and replace "-" with "/"
  return replaceDashWithSlash(date.toLocaleDateString());
}

export function calculateEndDate(startDate, no_of_weeks) {
  // Validate startDate
  const date = new Date(startDate);
  if (isNaN(date.getTime())) {
    return "-";
  }

  // Validate no_of_weeks
  if (typeof no_of_weeks !== "number" || !Number.isInteger(no_of_weeks) || no_of_weeks < 1) {
    return "-";
  }

  // Add (no_of_weeks * 7 - 1) days to include the start date in the count
  date.setDate(date.getDate() + (no_of_weeks * 7 - 1));

  // Format as YYYY-MM-DD (handles month/year rollovers, leap years, etc.)
  const year = date.getFullYear();
  const month = date.toLocaleString("default", { month: "long" });
  const day = String(date.getDate());

  return `${day} ${month}, ${year}`;
}

//  2023-05-10 => "Joined on Wednesday, May 10th 2023"
export function formatJoinDate(dateString) {
  const date = new Date(dateString);

  const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
  const formatted = date.toLocaleDateString("en-US", options);

  const day = date.getDate();
  const suffix = getDaySuffix(day);

  // Replace the numeric day with day + suffix (e.g., 10 → 10th)
  const withSuffix = formatted.replace(/\d+/, `${day}${suffix}`);

  return `Joined on ${withSuffix}`;
}
function getDaySuffix(day) {
  if (day >= 11 && day <= 13) return "th";
  switch (day % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}

export function toggleItemInArray(array, item) {
  const index = array.indexOf(item);
  if (index === -1) {
    return [...array, item]; // add
  } else {
    return array.filter((_, i) => i !== index); // remove
  }
}

export function addIfNotExists(array, item) {
  if (!array.includes(item)) {
    return [...array, item];
  }
  return array;
}

export function removeIfExists(array, item) {
  return array.filter(i => i !== item);
}

export function isExistInsideArray(array, item, conditionFn) {
  if (!Array.isArray(array)) return false;

  const isSelected = array.some(selectedItem => {
    if (typeof conditionFn === "function") {
      return conditionFn(selectedItem, item); // use parent condition
    }
    // default condition: compare by `id`
    return selectedItem.id === item.id;
  });

  return isSelected;
}

export function findItemInArray(array, targetItem, conditionFn) {
  if (!Array.isArray(array)) return null;

  return (
    array.find(item => {
      if (typeof conditionFn === "function") {
        return conditionFn(item, targetItem);
      }
      // Default condition: compare by id
      return item.id === targetItem.id;
    }) || null
  );
}

export const formatTime = timeInSeconds => {
  const minutes = Math.floor(timeInSeconds / 60);
  const seconds = Math.floor(timeInSeconds % 60);
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
};

export const formatFileSize = size => {
  if (size < 1024) return `${size} bytes`;
  else if (size < 1024 * 1024) return `${(size / 1024).toFixed(2)} KB`;
  else return `${(size / (1024 * 1024)).toFixed(2)} MB`;
};

export const mergedRefs = (...refs) => {
  return node => {
    refs.forEach(ref => {
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    });
  };
};

export const Permissions = {
  BRANCHES: "branches",
  USERS: "users",
  VOUCHERS: "vouchers",
  EMPLOYEES: "employee",
  SALARY: "salary",
  DELAYED: "delayed",
  PATIENT: "patient",
  COMPLAINTS: "complaints",
  HAIR: "hair",
  INJECTIONS: "injections",
};
export const subPermissions = {
  VIEW: "view",
  STORE: "store",
  EDIT: "edit",
  DELETE: "delete",
};

export const getDataFromResponse = response => {
  return response?.data;
};

export function truncateText({ text, maxLength, maxLengthPercent = 0.2 }) {
  if (typeof text !== "string") return "";

  let finalMaxLength = maxLength;
  if (
    typeof maxLengthPercent === "number" &&
    maxLengthPercent > 0 &&
    typeof window !== "undefined"
  ) {
    const screenWidth = window.innerWidth;
    const avgCharWidth = 10;
    finalMaxLength = Math.floor((screenWidth * maxLengthPercent) / avgCharWidth);
  }

  if (text.length <= finalMaxLength) return text;
  return `${text.slice(0, finalMaxLength)}...`;
}

// export function formatDateOrTime({ input, type = "date" }) {
//   const date = new Date(input);

//   if (type === "date") {
//     // Returns YYYY-MM-DD in local time
//     const year = date.getFullYear();
//     const month = String(date.getMonth() + 1).padStart(2, "0");
//     const day = String(date.getDate()).padStart(2, "0");
//     return `${year}-${month}-${day}`;
//   } else if (type === "time") {
//     // Returns HH:MM in 24-hour format (local time)
//     const hours = String(date.getHours()).padStart(2, "0");
//     const minutes = String(date.getMinutes()).padStart(2, "0");
//     return `${hours}:${minutes}`;
//   } else {
//     throw new Error("Invalid type. Use 'date' or 'time'.");
//   }
// }

// export function formatDateOrTime({ input, type = "date" }) {
//   // إذا لم تكن القيمة قابلة للتحويل إلى تاريخ صالح
//   const date = new Date(input);
//   if (isNaN(date.getTime())) {
//     return input; // تجاهلها وأعدها كما هي
//   }

//   if (type === "date") {
//     const year = date.getFullYear();
//     const month = String(date.getMonth() + 1).padStart(2, "0");
//     const day = String(date.getDate()).padStart(2, "0");
//     return `${year}-${month}-${day}`;
//   } else if (type === "time") {
//     const hours = String(date.getHours()).padStart(2, "0");
//     const minutes = String(date.getMinutes()).padStart(2, "0");
//     return `${hours}:${minutes}`;
//   } else {
//     throw new Error("Invalid type. Use 'date' or 'time'.");
//   }
// }
export function formatDateOrTime({ input, type = "date" }) {
  if (typeof input === "string") {
    // إذا كانت الصيغة على شكل DD/MM/YYYY نحولها إلى YYYY-MM-DD
    const match = input.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (match) {
      const [, day, month, year] = match;
      input = `${year}-${month}-${day}`;
    }
  }

  const date = new Date(input);

  // إذا لم تكن القيمة قابلة للتحويل إلى تاريخ صالح
  if (isNaN(date.getTime())) {
    return input; // تجاهلها وأعدها كما هي
  }

  if (type === "date") {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`; // السنة أولاً ثم الشهر ثم اليوم
  } else if (type === "time") {
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
  } else {
    throw new Error("Invalid type. Use 'date' or 'time'.");
  }
}

export const showResponse = async ({ api }) => {
  const response = await api();
  showSuccess({ message: response.message });
  return response;
};

export const handleBackendErrors = ({ error, setError, removeRedirect = true }) => {
  if (error?.response) {
    if (error.response.status === 403) {
      if (removeRedirect) {
        window.location.href = "/homePage";
      }
    }
    const errorData = error.response.data;

    // Handle field-specific errors
    if (errorData.errors && Object.keys(errorData.errors).length > 0) {
      Object.keys(errorData.errors).forEach(field => {
        // Handle specific field name mappings (client_id, bill_type_id, delegate_id)
        const fieldName = field.endsWith("_id") ? field : field;

        if (setError) {
          // Set the error for the specific field
          setError(fieldName, {
            type: "manual",
            message: errorData.errors[field][0],
          });
        }
      });
    } else if (errorData.message) {
      // Handle general error message if no specific field errors
      showError(errorData.message);
    }
  }
};

export function pluckProperty(array, key) {
  if (!Array.isArray(array)) return [];

  return array.map(item => item[key]);
}

export const hasPermissionFunction = ({ group, type }) => {
  let permissions = [];

  try {
    const authString = localStorage.getItem("authData");
    if (authString) {
      const authData = JSON.parse(authString);
      const data = authData?.user?.role;
      permissions = Array.isArray(data.permissions) ? data.permissions : [];
    }
  } catch (error) {
    console.error("Error parsing auth data:", error);
  }

  const hasPermission =
    Array.isArray(permissions) &&
    permissions.some(perm => perm.group === group && perm.type === type);

  return hasPermission;
};

export const formatSalary = salary => {
  if (salary === undefined || salary === null || salary === "") return "";
  return Number(salary).toLocaleString();
};

export function encryptId(id) {
  return btoa(id.toString()); // تشفير Base64
}

export function decryptId(encryptedId) {
  try {
    return atob(encryptedId); // فك التشفير
  } catch (error) {
    return null;
  }
}

export function getTimeSuffix(date, lang = "ar") {
  const hours = new Date(date).getHours();
  const isAM = hours < 12;

  if (lang === "ar") {
    return isAM ? " ص " : " م ";
  } else {
    return isAM ? " AM " : " PM ";
  }
}

export const formatTimeToSHow = (time24, i18n) => {
  if (!time24) return "";
  const [hours, minutes] = time24.split(":").map(Number);
  const period =
    hours >= 12 ? (i18n.language === "en" ? "PM" : "م") : i18n.language === "en" ? "AM" : "ص";
  const hours12 = hours % 12 || 12;
  return `${hours12}:${minutes.toString().padStart(2, "0")} ${period}`;
};
