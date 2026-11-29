'use client'

import { useEffect, useId, useState } from "react"
import { Label } from "@/shared/ui/kit/label"
import { Switch } from "@/shared/ui/kit/switch"

/** Private / Public switch for events. `func(isOn)` is called on every change; `isPost` sets the value. */
export const ToogleBtn = ({ func, isPost }: { func: (isOn: boolean) => void; isPost: boolean }) => {
    const [on, setOn] = useState(isPost);
    const id = useId();

    useEffect(() => setOn(isPost), [isPost]);

    return (
        <div className="flex items-center gap-3">
            <Switch
                id={id}
                checked={on}
                onCheckedChange={(checked) => {
                    setOn(checked);
                    func(checked);
                }}
            />
            <Label htmlFor={id} className="min-w-12 font-medium">{on ? "Public" : "Private"}</Label>
        </div>
    );
};
