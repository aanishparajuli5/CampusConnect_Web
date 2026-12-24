import { useState } from "react";
import Input from "./Input";
export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <Input {...props} type={visible ? "text" : "password"} />
      <label className="flex items-center gap-2 text-sm text-[#5D5C7E]">
        <input
          type="checkbox"
          checked={visible}
          onChange={() => setVisible(!visible)}
          className="h-4 w-4 accent-[#5948DC]"
        />
        Show password
      </label>
    </div>
  );
}