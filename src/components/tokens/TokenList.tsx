
import React from 'react';
import { 
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Token, TokenStatus } from '@/types/token';
import { format } from 'date-fns';
import { Clock, Ban, Check } from 'lucide-react';
import { TokenService } from '@/services/TokenService';

interface TokenListProps {
  tokens: Token[];
  onTokenUpdated: () => void;
  isLoading?: boolean;
}

const TokenList: React.FC<TokenListProps> = ({ 
  tokens,
  onTokenUpdated,
  isLoading = false
}) => {
  const handleStatusChange = async (tokenId: string, status: TokenStatus) => {
    const success = await TokenService.updateTokenStatus(tokenId, status);
    if (success) {
      onTokenUpdated();
    }
  };

  const getStatusBadge = (status: TokenStatus) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-500"><Check className="h-3 w-3 mr-1" /> Active</Badge>;
      case 'expired':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" /> Expired</Badge>;
      case 'revoked':
        return <Badge variant="destructive"><Ban className="h-3 w-3 mr-1" /> Revoked</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'PPp');
    } catch (e) {
      return dateString;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Tokens</CardTitle>
          <CardDescription>Loading tokens...</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center py-6">
          <div className="animate-pulse flex space-x-4">
            <div className="flex-1 space-y-4 py-1">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (tokens.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Tokens</CardTitle>
          <CardDescription>No tokens found</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground py-6">
            No tokens have been created yet.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tokens</CardTitle>
        <CardDescription>Manage your access tokens</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Valid Until</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tokens.map((token) => (
              <TableRow key={token.id}>
                <TableCell className="font-mono text-xs">{token.id.substring(0, 8)}...</TableCell>
                <TableCell>{token.amount} credits</TableCell>
                <TableCell>{formatDate(token.valid_to)}</TableCell>
                <TableCell>{getStatusBadge(token.status)}</TableCell>
                <TableCell className="text-right">
                  {token.status === 'active' && (
                    <Button 
                      variant="destructive" 
                      size="sm"
                      onClick={() => handleStatusChange(token.id, 'revoked')}
                    >
                      Revoke
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default TokenList;
