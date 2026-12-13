import { useEffect, useState } from "react";

/** Visible copy taken from the booking screenshots. Dates are computed, not stored here. */
export const BOOKING = {
  mobile: "7972861253",
  passengerName: "Nimesh Vishwakarma",
  thankYou: "Thank You Nimesh Vishwakarma, Happy Journey !",
  seasonId: "X03VEIA251",
  bookingCode: "R19222",
  previewHeading: "Dynamic preview will close in",
  previewLabel: "Ticket Booking Date & Time",
  nonTransferable: "Ticket is Non-Transferable",
  source: "VIRAR",
  destination: "ANDHERI",
  distance: "39 km",
  distanceRoute: "— 39 km —",
  ticketType: "MONTHLY",
  trainTypes: "AC-EMU",
  travelClass: "FIRST",
  fare: "1870.00",
  via: "Via: 1RT>>BSR",
  age: "27 years",
  idTypeLabel: "ID Type*",
  idType: "PAN Card",
  idNumber: "BFXPV8990R",
  status: "ACTIVE",
  kind: "Unreserved",
};

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function pad(value) {
  return String(value).padStart(2, "0");
}

/** Local calendar day minus `daysBack`, with the current clock time. */
function bookingCalendarDaysAgoAtNowClock(daysBack = 2) {
  const now = new Date();
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - daysBack,
    now.getHours(),
    now.getMinutes(),
    now.getSeconds(),
  );
}

/** Day before the same date next month (monthly season window). */
function monthlyValidUpto(from) {
  const day = from.getDate();
  const nextMonth = new Date(from.getFullYear(), from.getMonth() + 1, 1);
  const lastDay = new Date(
    nextMonth.getFullYear(),
    nextMonth.getMonth() + 1,
    0,
  ).getDate();
  const sameDayNextMonth = new Date(
    nextMonth.getFullYear(),
    nextMonth.getMonth(),
    Math.min(day, lastDay),
  );
  sameDayNextMonth.setDate(sameDayNextMonth.getDate() - 1);
  return sameDayNextMonth;
}

function formatPreviewBookingLine(d) {
  return `${pad(d.getDate())} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatBookedOnLine(d) {
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDateOnly(d) {
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

function formatListDate(d) {
  const year = String(d.getFullYear()).slice(-2);
  return `${WEEKDAYS_SHORT[d.getDay()]}, ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${year}`;
}

function distanceKmToken(distance) {
  const digits = String(distance).replace(/[^\d.]/g, "");
  return digits ? `${digits}KM` : "0KM";
}

function formatIsoDate(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function buildQrValue(booked, validUpto) {
  const unit = [
    "UTS",
    "SEASON",
    BOOKING.seasonId,
    BOOKING.bookingCode,
    BOOKING.mobile,
    BOOKING.source,
    BOOKING.destination,
    "1RT>>BSR",
    distanceKmToken(BOOKING.distance),
    `BOOKED:${formatIsoDate(booked)}T${pad(booked.getHours())}:${pad(booked.getMinutes())}:00`,
    `VALID:${formatIsoDate(booked)}:${formatIsoDate(validUpto)}`,
    BOOKING.ticketType,
    BOOKING.trainTypes,
    BOOKING.travelClass,
    BOOKING.fare,
    `NAME:${BOOKING.passengerName.toUpperCase()}`,
    "AGE:27",
    `ID:${BOOKING.idNumber}`,
  ].join("|");
  return unit + unit + unit;
}

/**
 * Booking moment is two calendar days ago at the current time.
 * Valid Upto is the day before that date next month.
 */
export function getBookingDates() {
  const booked = bookingCalendarDaysAgoAtNowClock(2);
  const upto = monthlyValidUpto(booked);
  return {
    previewDateTime: formatPreviewBookingLine(booked),
    bookedOn: formatBookedOnLine(booked),
    validFrom: formatDateOnly(booked),
    validUpto: formatDateOnly(upto),
    listDate: formatListDate(booked),
    qrValue: buildQrValue(booked, upto),
  };
}

export const HEADER_BLUE = "#1C6AFE";

const BOOKING_FILE = "booking.json";
const EDITABLE_KEYS = [
  "seasonId",
  "source",
  "destination",
  "distance",
  "fare",
  "passengerName",
  "idType",
  "idNumber",
];

const bookingListeners = new Set();

export function subscribeBooking(listener) {
  bookingListeners.add(listener);
  return () => bookingListeners.delete(listener);
}

/** Bumps when updateBooking runs so screens re-read BOOKING. */
export function useBookingVersion() {
  const [version, setVersion] = useState(0);
  useEffect(() => subscribeBooking(() => setVersion((n) => n + 1)), []);
  return version;
}

function applyBookingPatch(patch) {
  const next = {};
  for (const key of EDITABLE_KEYS) {
    if (patch[key] == null) continue;
    const text = String(patch[key]).trim();
    if (text) next[key] = text;
  }
  Object.assign(BOOKING, next);
  if (next.passengerName) {
    BOOKING.thankYou = `Thank You ${BOOKING.passengerName}, Happy Journey !`;
  }
  if (next.distance) {
    BOOKING.distanceRoute = `— ${BOOKING.distance} —`;
  }
}

function bookingFile() {
  const { File, Paths } = require("expo-file-system");
  return new File(Paths.document, BOOKING_FILE);
}

function readSavedBooking() {
  const file = bookingFile();
  if (!file.exists) return null;
  const saved = JSON.parse(file.textSync());
  if (!saved || typeof saved !== "object") return null;
  return saved;
}

function writeSavedBooking() {
  const snapshot = {};
  for (const key of EDITABLE_KEYS) snapshot[key] = BOOKING[key];
  const file = bookingFile();
  if (!file.exists) file.create();
  file.write(JSON.stringify(snapshot));
}

/** App-private file. Android removes it on uninstall and Clear data. */
function hydrateBooking() {
  try {
    const saved = readSavedBooking();
    if (saved) applyBookingPatch(saved);
  } catch {
    // Storage is unavailable until the native file module is in the build.
  }
}

hydrateBooking();

export function updateBooking(patch) {
  applyBookingPatch(patch);
  try {
    writeSavedBooking();
  } catch {
    // Keep the in-memory edit even if the write fails.
  }
  bookingListeners.forEach((listener) => listener());
}
