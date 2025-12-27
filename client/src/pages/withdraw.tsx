import { useAuth } from "@/hooks/use-auth";
import { useGameState } from "@/hooks/use-game";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { WITHDRAWAL_CONFIG } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Clock, Loader2, Wallet } from "lucide-react";
import { motion } from "framer-motion";

export default function WithdrawPage() {
  const { user } = useAuth();
  const { data: gameState, isLoading: gameStateLoading, refetch: refetchGame } = useGameState();
  const queryClient = useQueryClient();

  const [amount, setAmount] = useState("");
  const [ewallet, setEwallet] = useState("");
  const [ewalletType, setEwalletType] = useState("OVO");

  console.log("Withdraw page loaded. GameState:", gameState, "Loading:", gameStateLoading);

  // Fetch withdrawal history
  const { data: withdrawals = [] } = useQuery({
    queryKey: [api.game.getWithdrawals.path],
    queryFn: async () => {
      const res = await fetch(api.game.getWithdrawals.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch withdrawals");
      return res.json();
    },
  });

  // Withdrawal mutation
  const withdrawMutation = useMutation({
    mutationFn: async () => {
      console.log("Starting withdrawal mutation with:", { amount: parseInt(amount), ewallet, ewalletType });
      
      const res = await fetch(api.game.withdraw.path, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parseInt(amount),
          ewallet,
          ewalletType,
        }),
      });

      console.log("Withdrawal response status:", res.status);
      
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        console.error("Withdrawal error:", data);
        throw new Error(data.message || `Withdrawal failed: ${res.statusText}`);
      }

      const result = await res.json();
      console.log("Withdrawal success:", result);
      return result;
    },
    onSuccess: () => {
      console.log("Withdrawal mutation succeeded");
      setAmount("");
      setEwallet("");
      queryClient.invalidateQueries({ queryKey: [api.game.get.path] });
      queryClient.invalidateQueries({ queryKey: [api.game.getWithdrawals.path] });
      refetchGame();
    },
    onError: (error) => {
      console.error("Withdrawal mutation error:", error);
    }
  });

  const canWithdraw =
    gameState &&
    amount &&
    ewallet &&
    parseInt(amount) >= WITHDRAWAL_CONFIG.minAmount &&
    parseInt(amount) <= WITHDRAWAL_CONFIG.maxAmount &&
    parseInt(amount) <= gameState.balance;

  const processingFee = amount ? Math.floor(parseInt(amount) * WITHDRAWAL_CONFIG.processingFee) : 0;
  const netAmount = amount ? parseInt(amount) - processingFee : 0;

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <header className="space-y-2">
          <h1 className="font-display text-4xl md:text-5xl font-bold">Withdraw Earnings</h1>
          <p className="text-muted-foreground">Transfer your game balance to your e-wallet</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Withdrawal Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <h2 className="font-display text-2xl mb-6 flex items-center gap-2">
                <Wallet className="w-6 h-6 text-primary" />
                Withdrawal Details
              </h2>

              <div className="space-y-4">
                {/* Amount Input */}
                <div>
                  <label className="block text-sm font-medium mb-2">Amount (Rp)</label>
                  <Input
                    type="number"
                    placeholder="50000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    min={WITHDRAWAL_CONFIG.minAmount}
                    max={WITHDRAWAL_CONFIG.maxAmount}
                    disabled={withdrawMutation.isPending}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Min: Rp{WITHDRAWAL_CONFIG.minAmount.toLocaleString()} | Max: Rp{WITHDRAWAL_CONFIG.maxAmount.toLocaleString()}
                  </p>
                </div>

                {/* E-wallet Type */}
                <div>
                  <label className="block text-sm font-medium mb-2">E-wallet Type</label>
                  <Select value={ewalletType} onValueChange={setEwalletType} disabled={withdrawMutation.isPending}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {WITHDRAWAL_CONFIG.ewalletTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* E-wallet Number */}
                <div>
                  <label className="block text-sm font-medium mb-2">{ewalletType} Number</label>
                  <Input
                    type="text"
                    placeholder="e.g., 08123456789"
                    value={ewallet}
                    onChange={(e) => setEwallet(e.target.value)}
                    disabled={withdrawMutation.isPending}
                  />
                </div>

                {/* Fee Breakdown */}
                {amount && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-secondary/30 p-4 rounded-lg space-y-2"
                  >
                    <div className="flex justify-between text-sm">
                      <span>Amount:</span>
                      <span className="font-mono">Rp{parseInt(amount).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm text-destructive">
                      <span>Processing Fee (2%):</span>
                      <span className="font-mono">-Rp{processingFee.toLocaleString()}</span>
                    </div>
                    <div className="border-t border-white/10 pt-2 flex justify-between font-bold">
                      <span>You Receive:</span>
                      <span className="font-mono text-primary">Rp{netAmount.toLocaleString()}</span>
                    </div>
                  </motion.div>
                )}

                {/* Submit Button */}
                <div>
                  <Button
                    onClick={() => {
                      console.log("Withdraw button clicked. canWithdraw:", canWithdraw, "Amount:", amount, "Ewallet:", ewallet, "GameState:", gameState);
                      withdrawMutation.mutate();
                    }}
                    disabled={!canWithdraw || withdrawMutation.isPending}
                    className="w-full"
                    size="lg"
                    data-testid="button-withdraw-submit"
                  >
                    {withdrawMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      "Request Withdrawal"
                    )}
                  </Button>
                  {!canWithdraw && (
                    <p className="text-xs text-muted-foreground mt-2">
                      {!gameState ? "Loading balance..." : !amount ? "Enter amount" : !ewallet ? "Enter wallet number" : parseInt(amount) < WITHDRAWAL_CONFIG.minAmount ? `Minimum Rp${WITHDRAWAL_CONFIG.minAmount.toLocaleString()}` : parseInt(amount) > WITHDRAWAL_CONFIG.maxAmount ? `Maximum Rp${WITHDRAWAL_CONFIG.maxAmount.toLocaleString()}` : parseInt(amount) > (gameState?.balance || 0) ? "Insufficient balance" : ""}
                    </p>
                  )}
                </div>

                {withdrawMutation.isError && (
                  <div className="bg-destructive/10 border border-destructive/50 rounded-lg p-3 flex gap-2">
                    <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-destructive">{withdrawMutation.error?.message}</p>
                  </div>
                )}

                {withdrawMutation.isSuccess && (
                  <div className="bg-primary/10 border border-primary/50 rounded-lg p-3 flex gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-primary">Withdrawal request submitted! Processing...</p>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Sidebar - Balance & Info */}
          <div className="space-y-4">
            <Card className="p-6 bg-gradient-to-br from-primary/20 to-primary/5">
              <h3 className="font-bold text-sm text-muted-foreground mb-2">CURRENT BALANCE</h3>
              <p className="font-display text-3xl font-bold text-primary">Rp{gameState?.balance.toLocaleString() || "0"}</p>
            </Card>

            <Card className="p-4 bg-secondary/30">
              <h4 className="font-semibold text-sm mb-2">Withdrawal Info</h4>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li>• Minimum: Rp{WITHDRAWAL_CONFIG.minAmount.toLocaleString()}</li>
                <li>• Processing fee: 2%</li>
                <li>• Processed within 24 hours</li>
                <li>• All withdrawals use Stripe</li>
              </ul>
            </Card>
          </div>
        </div>

        {/* Withdrawal History */}
        <Card className="p-6">
          <h2 className="font-display text-2xl mb-4">Withdrawal History</h2>
          {withdrawals.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No withdrawals yet</p>
          ) : (
            <div className="space-y-3">
              {withdrawals.map((w) => (
                <div key={w.id} className="flex items-center justify-between p-4 border border-white/5 rounded-lg hover:bg-white/5 transition">
                  <div className="space-y-1">
                    <p className="font-mono font-bold">Rp{w.amount.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">
                      {w.ewalletType} • {w.ewallet}
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="flex items-center gap-2 justify-end">
                      {w.status === "pending" && <Clock className="w-4 h-4 text-yellow-500" />}
                      {w.status === "completed" && <CheckCircle2 className="w-4 h-4 text-primary" />}
                      <span className="text-sm font-semibold capitalize text-muted-foreground">{w.status}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {new Date(w.createdAt!).toLocaleDateString("id-ID")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
