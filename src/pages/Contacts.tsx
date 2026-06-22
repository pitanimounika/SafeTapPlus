import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, Plus, Pencil, Trash2, Users, Mail } from "lucide-react";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useApp, EmergencyContact } from "@/contexts/AppContext";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  name: z.string().min(2, "Name required"),
  relationship: z.string().min(2, "Relationship required"),
  phone: z.string().min(10, "Phone required"),
  email: z.string().email("Enter a valid email"),
});

type FormValues = z.infer<typeof schema>;

export default function Contacts() {
  const { emergencyContacts, addContact, updateContact, deleteContact } = useApp();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<EmergencyContact | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", relationship: "", phone: "", email: "" },
  });

  const openAdd = () => {
    setEditTarget(null);
    form.reset({ name: "", relationship: "", phone: "", email: "" });
    setOpen(true);
  };

  const openEdit = (contact: EmergencyContact) => {
    setEditTarget(contact);
    form.reset({
      name: contact.name,
      relationship: contact.relationship,
      phone: contact.phone,
      email: contact.email,
    });
    setOpen(true);
  };

  const onSubmit = (values: FormValues) => {
    if (editTarget) {
      updateContact(editTarget.id, values);
      toast({ title: "Contact updated" });
    } else {
      addContact(values);
      toast({ title: "Contact added" });
    }
    setOpen(false);
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      deleteContact(deleteTarget);
      toast({ title: "Contact removed", variant: "destructive" });
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center">
            <Users className="text-blue-400" size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Emergency Contacts</h1>
            <p className="text-slate-400 text-sm">{emergencyContacts.length} contact{emergencyContacts.length !== 1 ? "s" : ""} saved</p>
          </div>
        </div>
        <Button
          onClick={openAdd}
          data-testid="button-add-contact"
          className="bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_15px_rgba(139,92,246,0.4)] border border-purple-400/30"
        >
          <Plus size={16} className="mr-2" />
          Add Contact
        </Button>
      </motion.div>

      {emergencyContacts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="w-20 h-20 rounded-2xl bg-slate-800/60 border border-white/5 flex items-center justify-center mb-4">
            <Phone size={32} className="text-slate-600" />
          </div>
          <p className="text-slate-400 font-medium">No contacts yet</p>
          <p className="text-slate-500 text-sm mt-1">Add your emergency contacts to boost your safety score</p>
        </motion.div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {emergencyContacts.map((contact, i) => (
              <motion.div
                key={contact.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: i * 0.05 }}
                className="bg-slate-900/60 backdrop-blur-xl border border-purple-500/20 rounded-2xl p-5 flex items-center gap-4 hover:border-purple-500/40 transition-all"
                data-testid={`card-contact-${contact.id}`}
              >
                <div className="w-12 h-12 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center flex-shrink-0">
                  <span className="text-purple-300 font-bold text-lg">
                    {contact.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold truncate">{contact.name}</p>
                  <p className="text-slate-400 text-sm">{contact.relationship}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Phone size={12} className="text-purple-400 flex-shrink-0" />
                    <p className="text-purple-300 text-sm truncate">{contact.phone}</p>
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Mail size={12} className="text-blue-400 flex-shrink-0" />
                    <p className="text-blue-300 text-sm truncate">{contact.email}</p>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={() => openEdit(contact)}
                    data-testid={`button-edit-${contact.id}`}
                    className="w-9 h-9 rounded-lg bg-slate-700/50 hover:bg-purple-600/20 border border-white/5 hover:border-purple-500/30 flex items-center justify-center text-slate-400 hover:text-purple-300 transition-all"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(contact.id)}
                    data-testid={`button-delete-${contact.id}`}
                    className="w-9 h-9 rounded-lg bg-slate-700/50 hover:bg-red-600/20 border border-white/5 hover:border-red-500/30 flex items-center justify-center text-slate-400 hover:text-red-400 transition-all"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-slate-900 border-purple-500/30 text-white">
          <DialogHeader>
            <DialogTitle>{editTarget ? "Edit Contact" : "Add Emergency Contact"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-300">Contact Name</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-contact-name" className="bg-slate-800/50 border-purple-500/30 text-white" placeholder="Jane Doe" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="relationship"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-300">Relationship</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-contact-relationship" className="bg-slate-800/50 border-purple-500/30 text-white" placeholder="Sister, Friend, Doctor..." />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-300">Phone Number</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-contact-phone" className="bg-slate-800/50 border-purple-500/30 text-white" placeholder="+1 234 567 8900" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-300">Email Address</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
                        <Input
                          {...field}
                          type="email"
                          data-testid="input-contact-email"
                          className="pl-9 bg-slate-800/50 border-purple-500/30 text-white placeholder:text-slate-500 focus:border-purple-400"
                          placeholder="jane@example.com"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)} className="border-white/10 text-slate-300 hover:text-white">
                  Cancel
                </Button>
                <Button type="submit" data-testid="button-save-contact" className="bg-purple-600 hover:bg-purple-500 text-white">
                  {editTarget ? "Save Changes" : "Add Contact"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="bg-slate-900 border-red-500/30 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Contact?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              This will permanently remove this emergency contact.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 text-slate-300">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} data-testid="button-confirm-delete" className="bg-red-600 hover:bg-red-500 text-white">
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
