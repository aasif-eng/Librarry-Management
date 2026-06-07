import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { SectionOccupancy } from '@/types';

interface SectionBarsProps {
  sections: SectionOccupancy[];
}

export function SectionBars({ sections }: SectionBarsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Section-wise Occupancy</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {sections.length === 0 && (
          <p className="text-sm text-muted-foreground">No sections configured yet.</p>
        )}
        {sections.map((s) => {
          const total = Number(s.total);
          const occupied = Number(s.occupied);
          const percent = total ? Math.round((occupied / total) * 100) : 0;
          return (
            <div key={s.section} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-foreground">{s.section}</span>
                <span className="text-muted-foreground">
                  {occupied}/{total} · {percent}%
                </span>
              </div>
              <Progress value={percent} indicatorClassName="bg-indigo-600" />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export default SectionBars;
