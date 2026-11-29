import { clientSupabase } from "./auth.js";

const payOrderIdElem = document.querySelector("#pay-order-id");
const payAmountElem = document.querySelector("#pay-amount");
const btnPaySuccess = document.querySelector("#btn-pay-success");
const btnPayCancel = document.querySelector("#btn-pay-cancel");
const paymentLoading = document.querySelector("#paymentLoading");

// متغیر برای نگه داشتن آیدی سفارش
let currentOrderId = null;
const initPaymentPage = async () => {
  const urlParams = new URLSearchParams(window.location.search);
  currentOrderId = urlParams.get("id");
  if (!currentOrderId) {
    window.location.href = "index.html";
    return;
  }
  try {
    const { data: orderData, error } = await clientSupabase
      .from("orders")
      .select("id,total_price, status")
      .eq("id", currentOrderId)
      .single();

    if (error) throw error;
    if (!orderData) throw new Error("orderData in not found");
    if (orderData.status === "paid") {
      alert("این سفارش قبلا پرداخت شده است");
      window.location.href = "profile.html";
      return;
    }
    // نمایش اطلاعات در صفحه
    payOrderIdElem.innerText = orderData.id.slice(0, 8);
    payAmountElem.innerText = orderData.total_price.toLocaleString("fa-IR");
  } catch (error) {
    console.error("خطا در دریافت اطلاعات سفارش", error);
    if (error.message === "orderData in not found") {
      alert("سفارش مورد نظر یافت نشد");
    } else {
      alert("خطا در دریافت اطلاعات سفارش");
    }
    window.location.href = "profile.html";
  }
};
const handlePaymentSuccess = async () => {
  if (!currentOrderId) return;
  paymentLoading.classList.remove("hidden");
  btnPaySuccess.disabled = true;
  btnPayCancel.disabled = true;
  try {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    const { error } = await clientSupabase
      .from("orders")
      .update({ status: "paid" })
      .eq("id", currentOrderId);
    if (error) throw error;
    window.location.href = "profile.html?payment=success";
  } catch (error) {
    console.error("خطا در پرداخت", error);
    alert("خطا در انجام پرداخت لطفا دوباره تلاش کنید");
    paymentLoading.classList.add("hidden");
    btnPayCancel.disabled = false;
    btnPaySuccess.disabled = false;
  }
};
const handlePaymentCancle = () => {
  window.location.href = "profile.html";
};
document.addEventListener("DOMContentLoaded", initPaymentPage);
btnPaySuccess.addEventListener("click", handlePaymentSuccess);
btnPayCancel.addEventListener("click", handlePaymentCancle);
