import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getCitizenDocuments, deleteDocument } from '@/shared/api/citizens';
import type { CitizenDocument } from '@/entities/document/model/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Skeleton } from '@/shared/ui/skeleton';
import { formatDate } from '@/shared/lib/utils';
import { Plus, Edit, Trash2, Inbox } from 'lucide-react';
import { toast } from 'sonner';
import { AddDocumentDialog } from '@/features/citizen-form/ui/AddDocumentDialog';

interface DocumentsTabProps {
  citizenId: string;
}

const docStatusColors: Record<string, string> = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Expired: 'bg-red-50 text-red-700 border-red-200',
  Revoked: 'bg-gray-100 text-gray-600 border-gray-200',
};

const docStatusLabels: Record<string, string> = {
  Active: 'Активен',
  Expired: 'Истек',
  Revoked: 'Отозван',
};

export function DocumentsTab({ citizenId }: DocumentsTabProps) {
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<CitizenDocument | undefined>(undefined);
  const queryClient = useQueryClient();

  const { data: documents, isLoading } = useQuery({
    queryKey: ['citizen-documents', citizenId],
    queryFn: () => getCitizenDocuments(citizenId),
  });

  const handleDelete = async (docId: string) => {
    if (window.confirm('Вы действительно хотите удалить этот документ?')) {
      try {
        await deleteDocument(citizenId, docId);
        queryClient.invalidateQueries({ queryKey: ['citizen-documents', citizenId] });
        queryClient.invalidateQueries({ queryKey: ['citizen-history', citizenId] });
        toast.success('Документ успешно удален');
      } catch {
        toast.error('Ошибка при удалении документа');
      }
    }
  };

  const handleOpenChange = (open: boolean) => {
    setAddDialogOpen(open);
    if (!open) {
      setSelectedDoc(undefined);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">
            Документы ({documents?.length || 0})
          </h3>
          <Button size="sm" className="gap-1.5" onClick={() => setAddDialogOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Добавить документ
          </Button>
        </div>

        {documents && documents.length > 0 ? (
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="text-xs font-semibold">Тип</TableHead>
                  <TableHead className="text-xs font-semibold">Серия</TableHead>
                  <TableHead className="text-xs font-semibold">Номер</TableHead>
                  <TableHead className="text-xs font-semibold">Выдан</TableHead>
                  <TableHead className="text-xs font-semibold">Дата выдачи</TableHead>
                  <TableHead className="text-xs font-semibold">Срок действия</TableHead>
                  <TableHead className="text-xs font-semibold">Статус</TableHead>
                  <TableHead className="text-xs font-semibold w-[80px]">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documents.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell className="font-medium text-sm">{doc.type}</TableCell>
                    <TableCell className="text-sm text-muted-foreground font-mono">
                      {doc.series}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground font-mono">
                      {doc.number}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                      {doc.issuedBy}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(doc.issueDate)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(doc.expirationDate)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={docStatusColors[doc.status] || ''}>
                        {docStatusLabels[doc.status] || doc.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => {
                            setSelectedDoc(doc);
                            setAddDialogOpen(true);
                          }}
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive"
                          onClick={() => handleDelete(doc.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 border border-border rounded-lg">
            <Inbox className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">Документы не найдены</p>
          </div>
        )}
      </div>
      <AddDocumentDialog
        open={addDialogOpen}
        onOpenChange={handleOpenChange}
        citizenId={citizenId}
        document={selectedDoc}
      />
    </>
  );
}
