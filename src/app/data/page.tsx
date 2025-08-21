import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Book, FileText, Clock } from 'lucide-react';

const studyMaterials = [
  {
    id: "1",
    name: "Physics - Chapter 1: Kinematics",
    type: "PDF",
    date: "2024-07-28",
  },
  {
    id: "2",
    name: "Chemistry - The Mole Concept",
    type: "Notes",
    date: "2024-07-27",
  },
  {
    id: "3",
    name: "Biology - Cell Structure",
    type: "PDF",
    date: "2024-07-25",
  },
];

export default function DataPage() {
  return (
    <main className="flex-1 p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>History</CardTitle>
          <CardDescription>Your history of uploaded study materials.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Date Added</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {studyMaterials.map((material) => (
                <TableRow key={material.id}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <Book className="h-4 w-4 text-muted-foreground" />
                    {material.name}
                  </TableCell>
                  <TableCell>{material.type}</TableCell>
                  <TableCell className="text-right">{material.date}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}
