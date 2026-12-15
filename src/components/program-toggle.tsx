import { ProgramMap, programLabel } from "@/data/programs";
import { customCoursesAtom } from "@/store/customCourses";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.tsx";
import { Button } from "@/components/ui/button.tsx";
import { useAtom } from "jotai";
import { Program, programAtom } from "@/store/settings.ts";
import { toast } from "sonner";
import { planningAtom } from "@/store/planning.ts";
import { gradesAtom } from "@/store/grades.ts";

export function ProgramToggle() {
  const [, setCustomCourses] = useAtom(customCoursesAtom);
  const [, setProgram] = useAtom(programAtom);

  const [, setPlanning] = useAtom(planningAtom);
  const [, setGrading] = useAtom(gradesAtom);

  const changeProgram = (value: Program) => {
    setProgram(value);

    setPlanning([]);
    setCustomCourses([]);
    setGrading([]);

    toast.success(`Changed programme to ${programLabel(value)}`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="w-full" asChild>
        <Button variant="destructive" className="w-full">
          <span>Choose another programme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {ProgramMap.map((program) => (
          <DropdownMenuItem key={program} onClick={() => changeProgram(program)}>
            {programLabel(program)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
