import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { useState } from "react";

export const UsersManagement = () => {
  const [selectedMessage, setSelectedMessage] = useState<any>(null);

  // Fetch Contact Messages Only
  const { data: contactMessages, isLoading } = useQuery({
    queryKey: ["contact-messages"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="space-y-10">

      {/* ===================== CONTACT MESSAGES ONLY ===================== */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Messages</CardTitle>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <p>Loading...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {contactMessages?.map((msg: any) => (
                  <TableRow key={msg.id}>
                    <TableCell>{msg.name}</TableCell>
                    <TableCell>{msg.phone || "N/A"}</TableCell>
                    <TableCell>{msg.email}</TableCell>
                    <TableCell>{msg.subject}</TableCell>

                    {/* VIEW MESSAGE BUTTON */}
                    <TableCell>
                      <Dialog>
                        <DialogTrigger
                          className="text-primary underline"
                          onClick={() => setSelectedMessage(msg)}
                        >
                          View
                        </DialogTrigger>

                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Message from {msg.name}</DialogTitle>
                          </DialogHeader>

                          <div className="mt-4 space-y-2">
                            <p><strong>Name:</strong> {msg.name}</p>
                            <p><strong>Email:</strong> {msg.email}</p>
                            <p><strong>Phone:</strong> {msg.phone || "N/A"}</p>
                            <p><strong>Subject:</strong> {msg.subject}</p>
                            <p><strong>Message:</strong></p>
                            <p className="p-3 bg-muted rounded">{msg.message}</p>
                            <p className="text-sm text-muted-foreground">
                              Sent on: {new Date(msg.created_at).toLocaleString()}
                            </p>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </TableCell>

                    <TableCell>
                      {new Date(msg.created_at).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {contactMessages?.length === 0 && (
            <p className="text-muted-foreground mt-3">
              No contact messages.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
