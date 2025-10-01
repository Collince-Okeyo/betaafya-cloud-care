import React from 'react';
import { format } from 'date-fns';
import { Token } from '@/types/token';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Clock, XCircle } from 'lucide-react';

const TokenStatusBadge = ({ status }: { status: string }) => {
  if (status === 'active') {
    return <Badge variant="outline" className="bg-green-500/10 text-green-500 dark:bg-green-500/20 dark:text-green-400"><CheckCircle className="w-3 h-3 mr-1" /> Active</Badge>;
  } else if (status === 'expired') {
    return <Badge variant="outline" className="bg-amber-500/10 text-amber-500 dark:bg-amber-500/20 dark:text-amber-400"><Clock className="w-3 h-3 mr-1" /> Expired</Badge>;
  } else {
    return <Badge variant="destructive" className="bg-red-500/10 text-red-500 dark:bg-red-500/20 dark:text-red-400"><XCircle className="w-3 h-3 mr-1" /> Revoked</Badge>;
  }
};

interface TokenCardProps {
  token: Token;
  onRevoke?: () => void;
}

const TokenCard: React.FC<TokenCardProps> = ({ token, onRevoke }) => {
  const validToDate = new Date(token.valid_to);
  const isExpired = validToDate < new Date();
  
  const getStatusClass = () => {
    if (token.status === 'active') return 'border-green-500/20 bg-green-500/5 dark:bg-green-500/10';
    if (token.status === 'expired') return 'border-amber-500/20 bg-amber-500/5 dark:bg-amber-500/10';
    return 'border-red-500/20 bg-red-500/5 dark:bg-red-500/10';
  };

  return (
    <Card className={`${getStatusClass()} hover:shadow-md transition-all`}>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div className="text-lg font-medium">KSH {token.amount}</div>
          <TokenStatusBadge status={token.status} />
        </div>
        <div className="text-sm text-muted-foreground">
          Created on {format(new Date(token.created_at), 'PP')}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Valid from:</span>
            <span className="text-foreground">{format(new Date(token.valid_from), 'PP')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Valid to:</span>
            <span className={`${isExpired ? 'text-red-500 dark:text-red-400 font-medium' : 'text-foreground'}`}>
              {format(validToDate, 'PP')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">ID:</span>
            <span className="text-xs truncate max-w-[150px] text-foreground" title={token.id}>{token.id}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TokenCard;
