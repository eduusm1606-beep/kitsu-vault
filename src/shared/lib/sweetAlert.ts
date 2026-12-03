import Swal from "sweetalert2";

export function showToast(title: string, icon: "success" | "info" = "success") {
  return Swal.fire({
    toast: true,
    position: "bottom-end",
    icon,
    title,
    showConfirmButton: false,
    timer: 2000,
  });
}