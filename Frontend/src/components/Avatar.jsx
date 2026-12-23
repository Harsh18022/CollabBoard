import { useContext, useState } from "react";
import API from "../api/axios";
import { MembersContext } from "../context/MembersContext";
import { pickFor } from "../utils/pickFor";

const COLORS = ["#BFD6FF", "#FFC44D", "#FF9DB0", "#8FE3B5"];

const SIZES = {
  small: { box: "size-7 text-sm", dot: "size-3" },
  large: { box: "size-28 text-5xl", dot: "size-6" },
};

// Their photo, or the first letter of their name. Decorative: show the name,
// and "online", as text next to it.
export default function Avatar({ person, online = false, size = "small" }) {
  const members = useContext(MembersContext);
  const [brokenPhoto, setBrokenPhoto] = useState("");
  const { _id, name, photo } = members.find((m) => m._id === person._id) ?? person;
  const { box, dot } = SIZES[size];

  return (
    <span
      aria-hidden="true"
      className={`relative grid shrink-0 place-items-center rounded-full font-bold text-brand-ink ${box}`}
      style={{ background: pickFor(_id, COLORS) }}
    >
      {photo && photo !== brokenPhoto ? (
        <img
          src={`${API.defaults.baseURL}/photos/${photo}`}
          alt=""
          draggable={false}
          onError={() => setBrokenPhoto(photo)}
          className="size-full rounded-full object-cover"
        />
      ) : (
        name.charAt(0).toUpperCase()
      )}
      {online && <span className={`absolute -right-0.5 -bottom-0.5 rounded-full border-2 border-white bg-[#17A65A] ${dot}`} />}
    </span>
  );
}
